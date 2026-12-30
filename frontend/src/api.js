const API = "http://localhost:5000"

export function call(path, method = "GET", body) {
  return fetch(API + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + localStorage.getItem("token")
    },
    body: body ? JSON.stringify(body) : undefined
  }).then(r => r.json())
}

export { API }
