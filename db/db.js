const mongoose = require('mongoose');

function connect(){
    mongoose.connect(process.env.MONGO_URL).then(()=>{
        console.log('This service is connected to the DB successfully!!!')
    }).catch(err=>{
        console.log(err)
    });
}

module.exports=connect; 