const { User } = require("../models");

const createAdmin = async () => {

    const ADMIN_FULLNAME = process.env.ADMIN_FULLNAME || "Admin";
    const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@gmail.com";
    const ADMIN_PHONE = process.env.ADMIN_PHONE || "+237680700587";
    const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "1234567a";

    // Verify if admin already exists
    
    const isAdminExists = await User.findOne( { where: { email : ADMIN_EMAIL }});

    if(isAdminExists != null) return;

    await User.create({
        "fullname" : ADMIN_FULLNAME,
        "email" : ADMIN_EMAIL,
        "phone": ADMIN_PHONE,
        "password" : ADMIN_PASSWORD,
        "role": "ADMIN"
    });

    console.log("Administrateur par defaut configure avec success");
}

module.exports = createAdmin