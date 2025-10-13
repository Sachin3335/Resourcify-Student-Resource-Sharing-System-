const cloudinary = require('cloudinary').v2;
const fs = require('fs');

cloudinary.config({
    cloud_name : process.env.cloud_name,
    api_secret : process.env.api_secret,
    api_key : process.env.api_key,
});


const UploadOnCloudinary = async (byteArrayBuffer)=>{
    try {

        const plimit = (await import('p-limit')).default;

        const limit = plimit(5);
    
        const uploadPromises =  byteArrayBuffer.map((file)=>{
            return limit(async()=>{

                    const extension = file.path.split('.').pop();

                    let extType;
                    
                    if(['pdf', 'docx', 'txt', 'csv', 'pptx'].includes(extension)){
                        extType = 'raw';

                    }else if(['mp4', 'mov', 'mkv', 'webm', 'flv'].includes(extension)){
                        extType = 'video';
                        
                    }else{
                        extType = 'image'
                    }

                    if(!extType){
                        throw new Error("No Extention Found Uploading Fail...");
                    }

                    const result = await cloudinary.uploader.upload(file.path, {
                        resource_type : extType,
                        folder : "IndexUser/specificFile",
                    })
                    return result;
                })
            });

        setTimeout(()=>{
            byteArrayBuffer.map((file)=>{
            fs.unlinkSync(file.path);
        });
        }, 500);

        return Promise.all(uploadPromises);

    } catch (error) {
        byteArrayBuffer.map((file)=>{
            fs.unlinkSync(file.path);
        });
        console.log("Error Occured : ", error.message);
        return null;
    }

}

const deleteUserFromCloudinary = async(sendPublicIdInArray)=>{

    sendPublicIdInArray.map(async(eachId)=>{

        await cloudinary.api.delete_resources(eachId.publicId, {
            resource_type : eachId.resourceType,
            invalidate: true
        });

    });
};

module.exports = {
    UploadOnCloudinary,
    deleteUserFromCloudinary
}