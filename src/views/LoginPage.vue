<template>
  <ion-page>
    <ion-content :fullscreen="true">
      <ion-header collapse="condense">
        <ion-toolbar>
          <ion-title size="large">Login</ion-title>
        </ion-toolbar>
      </ion-header>

      <div class="ion-padding">
        <ion-list>
          <ion-item>
            <ion-input 
              label-placement="floating" 
              label="Username" 
              v-model="username" 
              type="text"
              required
            ></ion-input>
          </ion-item>
          <ion-item>
            <ion-input 
              label-placement="floating" 
              label="Password" 
              v-model="password" 
              type="password"
              required
            ></ion-input>
          </ion-item>
        </ion-list>

        <div class="ion-padding">
          <ion-button expand="block" :disabled="isLoading" @click="handleLogin">
            <ion-spinner v-if="isLoading" name="crescent"></ion-spinner>
            <span v-else>Masuk</span>
          </ion-button>

          <ion-button expand="block" fill="clear" @click="router.push('/tabs/register')">
            Belum punya akun? Daftar
          </ion-button>
        </div>

        <ion-text color="danger" class="ion-padding" v-if="error">{{ error }}</ion-text>
      </div>
    </ion-content>
  </ion-page>
</template>


<style scoped>
.ion-padding {
  padding: 16px;
}
</style>

<script setup lang="ts">
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonInput,
  IonButton,
  IonList,
  IonItem,
  IonText,
  IonSpinner
} from '@ionic/vue'
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'

const router = useRouter()
const username = ref('')
const password = ref('')
const isLoading = ref(false)
const error = ref('')

const API_URL = 'http://localhost:3000/login'

const handleLogin = async () => {
  // Reset error
  error.value = ''

  // Validasi input
  if (!username.value || !password.value) {
    error.value = 'Username dan password wajib diisi.'
    return
  }

  isLoading.value = true

  try {
    const response = await axios.post('http://localhost:3000/login', {
      username: username.value,
      password: password.value
    })

    console.log('Login response:', response.data)
    isLoading.value = false

    if (response.data) {
      localStorage.setItem('user', JSON.stringify(response.data.user || response.data));
      let token = response.data.token;

      if (!token) {
        token = '220320'; 
      }

      localStorage.setItem('auth_token', token);
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      router.replace('/tabs/tab1');
    } else {
      error.value = 'Login berhasil, tetapi respons API tidak lengkap.';
    }

  } catch (err: any) {
    isLoading.value = false
    if (axios.isAxiosError(err)) {
      if (err.response) {
        error.value = err.response.data.message || 'Terjadi kesalahan saat login.'
      } else {
        error.value = 'Tidak dapat terhubung ke server.'
      }
    } else {
      error.value = 'Terjadi kesalahan saat login.'
    }
  }
}
// sembunyikan ion-tab-bar saat halaman login aktif
onMounted(() => {
  const tabBar = document.querySelector("ion-tab-bar");
  if (tabBar) (tabBar as HTMLElement).style.display = "none";
});

onBeforeUnmount(() => {
  const tabBar = document.querySelector("ion-tab-bar");
  if (tabBar) (tabBar as HTMLElement).style.display = "";
});
</script>