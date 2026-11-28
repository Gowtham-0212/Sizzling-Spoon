import bcrypt from 'bcrypt'

export function hashPass( password )
{
    const salt = 10
    const salted = bcrypt.genSaltSync(salt)
    const hash = bcrypt.hashSync(password,salted)
    return hash
}


