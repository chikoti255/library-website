import axios from 'axios'

// BASE_URL is '/' in dev and '/library/' in a production build, so the API
// and any hard redirect below stay correct under either deployment path.
const base = import.meta.env.BASE_URL

const client = axios.create({
  baseURL: `${base}api`,
  headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
})

client.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

client.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('auth_token')
      window.location.href = `${base}admin/login`
    }
    return Promise.reject(err)
  },
)

export default client
