<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>Data Post</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content :fullscreen="true">
      <ion-header collapse="condense">
        <ion-toolbar>
          <ion-title size="large">Data Post</ion-title>
        </ion-toolbar>
      </ion-header>
      <ion-button @click="() => router.push('/tabs/create')">Tambah Data</ion-button>
 <ion-card v-for="post in posts" :key="post.id">
  <ion-card-header>
    <ion-card-title><b>UserId:</b> {{ post.userId }}</ion-card-title>
    <ion-card-title><b>id:</b> {{ post.id }}</ion-card-title>
    <ion-card-subtitle><b>Title:</b> {{ post.title }}</ion-card-subtitle> <!-- Fix: Title harusnya huruf besar -->
  </ion-card-header>

  <ion-card-content>
    <b>Body:</b> {{ post.body }}
  </ion-card-content>

  <ion-button fill="clear" color="success" @click="() => router.push('/tabs/edit/' + post.id)">Ubah</ion-button>
  <ion-button fill="clear" color="danger" @click="deletePost(post.id)">Hapus</ion-button>
</ion-card>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
 import { useRouter } from 'vue-router';
 
  const router = useRouter();
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
} from "@ionic/vue";
import axios from "axios";

interface Post {
  userId: number;
  id: number;
  title: string;
  body: string;
}


const posts = ref<Post[]>([]);
onMounted(async () => {
  try {
    const response = await axios.get(
      "http://localhost:3000/data"
    );
    posts.value = response.data;
  } catch (error) {
    console.error(error);
  }
});

// Memanggil data saat komponen dimuat
const fetchData = async () => {
  try {
    const response = await axios.get('http://localhost:3000/data', {
      headers: {
        Authorization: 'Bearer 220320' // Token yang valid
      }
    });
    posts.value = response.data.data; // Mengambil data terbaru
  } catch (error) {
    console.error('Error fetching data:', error);
  }
}

async function deletePost(id: number) {
  if (!confirm('Yakin ingin menghapus data ini?')) {
    return;
  }

  try {
    const response = await axios.delete(`http://localhost:3000/data/${id}`, {
      headers: {
        'Authorization': 'Bearer 220320'
      }
    });

    console.log('Data berhasil dihapus:', response.data);
    
    // Hapus dari array lokal
    posts.value = posts.value.filter(post => post.id !== id);
    alert('Data berhasil dihapus');
  } catch (error) {
    if (axios.isAxiosError(error)) {
      alert(error.response?.data?.message || 'Gagal menghapus data');
    } else {
      alert('Terjadi kesalahan saat menghapus');
    }
  }
}
onMounted(() => {
  fetchData();
});
</script>