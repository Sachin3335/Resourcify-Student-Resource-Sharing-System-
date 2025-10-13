const paginate = (query, {page = 1, limit = 10} = {})=>{
    page = parseInt(page) || 1;

    limit = parseInt(limit) || 10;

    //skip for every next page it will skip 10 pages...
    const skip = (page - 1)*limit;

    //skip and limit are method of mongoose;
    return query.skip(skip).limit(limit);
}


module.exports = {
    paginate
}