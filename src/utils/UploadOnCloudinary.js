const cloudinary = require('cloudinary').v2;
const fs = require('fs');

cloudinary.config({
    cloud_name : process.env.cloud_name,
    api_secret : process.env.api_secret,
    api_key : process.env.api_key,
});

const UploadOnCloudinary = async (byteArrayBuffer)=>{
    
    const { deleteUserFromCloudinary } = module.exports;

    try {
        const plimit = (await import('p-limit')).default;
        const limit = plimit(5);
    
        const uploadPromises =  byteArrayBuffer.map((file)=>{
            return limit(async()=>{
                    
                const extension = file.path.split('.').pop().toLowerCase();
                let extType;
                
                if(['pdf', 'docx', 'txt', 'csv', 'pptx'].includes(extension)){
                    extType = 'raw';
                } else if(['mp4', 'mov', 'mkv', 'webm', 'flv'].includes(extension)){
                    extType = 'video';
                } else {
                    extType = 'image'
                }

                const result = await cloudinary.uploader.upload(file.path, {
                    resource_type : extType,
                    folder : "IndexUser/specificFile",
                });
                return result;
            });
        });

        const uploadResults = await Promise.allSettled(uploadPromises);

        byteArrayBuffer.forEach((file) => {
            if (fs.existsSync(file.path)) {
                fs.unlinkSync(file.path);
            }
        });

        const successfulUploads = [];
        const failedReasons = [];

        uploadResults.forEach(res => {
            if (res.status === 'fulfilled') {
                successfulUploads.push(res.value);
            } else {
                failedReasons.push(res.reason?.message || 'Unknown upload error');
            }
        });

        if (failedReasons.length > 0) {
            console.error("Upload failed for some files:", failedReasons.join('; '));
            
            if (successfulUploads.length > 0) {
                console.log(`Rolling back ${successfulUploads.length} successful uploads...`);
                
                const mediaToRollback = successfulUploads.map(r => ({
                    publicId: r.public_id,
                    resourceType: r.resource_type
                }));
                
                try {
                   
                    await deleteUserFromCloudinary(mediaToRollback);

                    console.log("Cloudinary rollback successful.");

                } catch (rollbackError) {

                    console.error("CRITICAL: Upload failed AND Cloudinary rollback failed.", rollbackError);

                }
            }
            
            throw new Error(`Partial upload failure: ${failedReasons.join(', ')}`);
        }

        console.log(`Successfully uploaded ${successfulUploads.length} files.`);

        return successfulUploads;

    } catch (error) {

        console.error("Error in UploadOnCloudinary:", error.message);
        

        byteArrayBuffer.forEach((file) => {
            if (fs.existsSync(file.path)) {
                fs.unlinkSync(file.path);
            }
        });
        
        throw error; 
    }
}

const deleteUserFromCloudinary = async(sendPublicIdInArray)=>{

    if (!sendPublicIdInArray || sendPublicIdInArray.length === 0) {
        console.log("No media to delete from Cloudinary.");
        return;
    }

    const groupedMedia = sendPublicIdInArray.reduce((acc, media) => {
        const { resourceType, publicId } = media;
        if (!acc[resourceType]) {
            acc[resourceType] = [];
        }
        acc[resourceType].push(publicId);
        return acc;
    }, {}); 

    const deletePromises = Object.entries(groupedMedia).map(([resourceType, publicIds]) => {

        console.log(`Batch-deleting ${publicIds.length} ${resourceType} files...`);

        return cloudinary.api.delete_resources(publicIds, {
            resource_type: resourceType,
            invalidate: true
        });
    });

    try {
        await Promise.all(deletePromises);

        console.log("Cloudinary batch-delete successful.");

    } catch (error) {
        console.error("Error during Cloudinary batch delete:", error.message);

        throw error;
    }
};

module.exports = {
    UploadOnCloudinary,
    deleteUserFromCloudinary
}