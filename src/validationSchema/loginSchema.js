import * as zod from "zod"

export const loginSchema = zod.object({
    phone: zod.string()
        .nonempty('Phone is required')
        .regex(/^[0-9]{11}$/, "Phone must be a 11-digit number"),
    password: zod.string()
        .nonempty('Password is required')
        .regex(/^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*#?&])[A-Za-z\d@$!%*#?&]{8,}$/, "Password must be Minimum eight characters, at least one letter, one number and one special character"),

})
