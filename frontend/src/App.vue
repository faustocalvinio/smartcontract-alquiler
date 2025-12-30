<template>
  <div id="app">
    <nav class="navbar">
      <h1>🏠 Contrato de Alquiler DApp</h1>
      <div class="nav-links">
        <router-link to="/">Inicio</router-link>
        <router-link to="/landlord">Propietario</router-link>
        <router-link to="/tenant">Inquilino</router-link>
      </div>
    </nav>
    
    <main class="container">
      <router-view />
    </main>
  </div>
</template>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  min-height: 100vh;
}

#app {
  min-height: 100vh;
}

.navbar {
  background: rgba(255, 255, 255, 0.95);
  padding: 1rem 2rem;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  display: flex;
  justify-content: space-between;
  align-items: center;
  position: sticky;
  top: 0;
  z-index: 1000;
  backdrop-filter: blur(10px);
}

.navbar h1 {
  color: #667eea;
  font-size: 1.5rem;
}

.nav-links {
  display: flex;
  gap: 1.5rem;
}

.nav-links a {
  color: #333;
  text-decoration: none;
  padding: 0.5rem 1rem;
  border-radius: 5px;
  transition: all 0.3s;
  font-weight: 500;
}

.nav-links a:hover,
.nav-links a.router-link-active {
  background: #667eea;
  color: white;
}

.container {
  max-width: 1200px;
  margin: 2rem auto;
  padding: 0 1rem;
}

.card {
  background: white;
  border-radius: 10px;
  padding: 2rem;
  margin-bottom: 1.5rem;
  box-shadow: 0 5px 20px rgba(0, 0, 0, 0.1);
}

.card h2 {
  color: #667eea;
  margin-bottom: 1rem;
  border-bottom: 2px solid #667eea;
  padding-bottom: 0.5rem;
}

.card h3 {
  color: #764ba2;
  margin-top: 1.5rem;
  margin-bottom: 0.75rem;
}

.form-group {
  margin-bottom: 1rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  color: #333;
  font-weight: 500;
}

.form-group input,
.form-group textarea {
  width: 100%;
  padding: 0.75rem;
  border: 2px solid #e0e0e0;
  border-radius: 5px;
  font-size: 1rem;
  transition: border-color 0.3s;
}

.form-group input:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #667eea;
}

button {
  background: #667eea;
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 5px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
  margin-right: 0.5rem;
  margin-bottom: 0.5rem;
}

button:hover {
  background: #764ba2;
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
}

button:disabled {
  background: #ccc;
  cursor: not-allowed;
  transform: none;
}

button.secondary {
  background: #48bb78;
}

button.secondary:hover {
  background: #38a169;
}

button.danger {
  background: #f56565;
}

button.danger:hover {
  background: #e53e3e;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1rem;
  margin: 1rem 0;
}

.info-item {
  background: #f7fafc;
  padding: 1rem;
  border-radius: 5px;
  border-left: 4px solid #667eea;
}

.info-item strong {
  display: block;
  color: #667eea;
  margin-bottom: 0.25rem;
  font-size: 0.875rem;
}

.info-item span {
  color: #333;
  font-size: 1rem;
  word-break: break-all;
}

.alert {
  padding: 1rem;
  border-radius: 5px;
  margin-bottom: 1rem;
}

.alert.success {
  background: #c6f6d5;
  color: #22543d;
  border-left: 4px solid #48bb78;
}

.alert.error {
  background: #fed7d7;
  color: #742a2a;
  border-left: 4px solid #f56565;
}

.alert.info {
  background: #bee3f8;
  color: #2c5282;
  border-left: 4px solid #4299e1;
}

.maintenance-list {
  list-style: none;
  padding: 0;
}

.maintenance-item {
  background: #f7fafc;
  padding: 1rem;
  margin-bottom: 0.5rem;
  border-radius: 5px;
  border-left: 4px solid #764ba2;
}

.maintenance-item.resolved {
  opacity: 0.6;
  border-left-color: #48bb78;
}

.loading {
  text-align: center;
  padding: 2rem;
  color: #667eea;
  font-size: 1.2rem;
}
</style>
