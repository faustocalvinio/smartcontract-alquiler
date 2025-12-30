import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import App from './App.vue'
import Home from './views/Home.vue'
import LandlordDashboard from './views/LandlordDashboard.vue'
import TenantDashboard from './views/TenantDashboard.vue'

const routes = [
    { path: '/', component: Home },
    { path: '/landlord', component: LandlordDashboard },
    { path: '/tenant', component: TenantDashboard }
]

const router = createRouter({
    history: createWebHistory(),
    routes
})

const app = createApp(App)
app.use(router)
app.mount('#app')
