const asyncHandler = (asyncfunc)=>{
    return (req, res, next)=>{
        Promise
            .resolve(
                asyncfunc(req, res, next)
            )
            .catch((error)=>{
                next(error)
            })
        }
    }

module.exports = {
    asyncHandler
}