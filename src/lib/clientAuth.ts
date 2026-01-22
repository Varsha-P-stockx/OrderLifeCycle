export function setToken(token:string){
    localStorage.setItem("token",token)
}

export function getToken(){
    return localStorage.getItem("token")
}

export function authHeader(){
    const token =getToken();

    return token ? {Authorization : `Bearer ${token}`} : {};
}
