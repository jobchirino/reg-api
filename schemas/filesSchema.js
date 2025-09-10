import z from "zod";

const fileDataSchema = z.object({
    CI: z.string()
    .nonempty("La CI es requerida")
    .pipe(
        z.coerce.number("La CI debe ser un numero")
        .min(1000000, "Por favor ingresa un CI valido")
        .max(99999999, "Por favor ingresa un CI valido")
    ),
    
    propietario: z.string().nonempty()
    .min(3, "El nombre debe tener minimo 3 caracteres")
    .max(255, "Por favor introduzca un valor valido")
}, "Input invalido")

const fileDataSchemaPatch = z.object({
    CI: z.string()
    .transform(val => val === '' ? undefined : Number(val))
    .refine(val => val === undefined || !isNaN(val),
      "El campo 'ci' debe ser un número válido."
    )
    .refine(val => (val >= 1000000 && val <= 99999999),
        "Por favor introduzca una CI valida"
    )
    .optional(),
    
    propietario: z.string()
    .min(4, "El campo Propietario debe tener mas de 3 caracteres")
    .max(255, "Introduzca un dato valido")
    .optional(),
})

export function validateDataFile(file){
    return fileDataSchema.safeParse(file)
}

export function validatePartialFileData(fileData){
    return fileDataSchemaPatch.safeParse(fileData)
}

