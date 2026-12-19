const validator = require("validator")

const validateInfo = (data) => {
    const requiredFields = ["fullName", "emailId", "userName", "password", "confirmPassword"]
    const hasAllFields = requiredFields.every(
        key => typeof data?.[key] === "string" && data[key].trim().length > 0
    )

    if (!hasAllFields)
        throw new Error("Some Field Missing")

    if (!validator.isEmail(data.emailId))
        throw new Error("Invalid Email")

    if (data.password !== data.confirmPassword)
        throw new Error("Passwords do not match")

    if (!validator.isStrongPassword(data.password))
        throw new Error("Weak Password")
}

module.exports = validateInfo
