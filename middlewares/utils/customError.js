export const createCustomError = (error) => {
    const customError = {}
    error.forEach(issue => {
        customError[issue.path[0]] = issue.message
    })
    return customError
}