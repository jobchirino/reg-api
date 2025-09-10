import z from "zod";

const userSchema = z.object({
    email: z.email("El email debe ser valido").nonempty("El email es requerido"),

    username: z.string("El Username debe ser una cadena de texto")
    .min(4, "El username debe tener minimo 4 caracteres")
    .max(20, "El username no debe superar los 20 caracteres"),

    password: z.string()
    .min(8, "La contraseña debe tener minimo 8 caracteres")
    .max(20, "La contraseña debe tener maximo 20 caracteres")
}, "Input invalido")

const login = z.object({
    email: z.email("El email debe ser valido").nonempty("El email es requerido"),
    password: z.string().nonempty("La contraseña es requerida")
}, "Input invalido")

export function validateUser(user){
    return userSchema.safeParse(user)
}

export function validateLogin(data){
    return login.safeParse(data)
}