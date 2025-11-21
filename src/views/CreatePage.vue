<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>Tambah Data Post</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content :fullscreen="true">
      <ion-header collapse="condense">
        <ion-toolbar>
          <ion-title size="large">Tambah Data Post</ion-title>
        </ion-toolbar>
      </ion-header>
        <ion-list>
          <ion-item>
                <ion-input label="User ID" v-model="userId"></ion-input>
            </ion-item>
            <ion-item>
                <ion-input label="Post ID" v-model="postId"></ion-input>
            </ion-item>
            <ion-item>
                <ion-input label="Judul" v-model="judul"></ion-input>
            </ion-item>
            <ion-item>
                <ion-input label="Deskripsi" v-model="deskripsi"></ion-input>
            </ion-item>
        </ion-list>    
        <ion-item>
            <ion-button @click="submitForm()">Simpan Data</ion-button>
        </ion-item>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonInput, IonButton} from '@ionic/vue';
import ExploreContainer from '@/components/ExploreContainer.vue';
import { ref } from "vue";
import { useRouter } from 'vue-router';
import  axios  from "axios"; 

const router = useRouter();
const userId = ref("")
const judul = ref("")
const deskripsi = ref("")
const postId = ref("")

const submitForm = async () => {
    // Validasi input
    if (!userId.value || !postId.value || !judul.value || !deskripsi.value) {
        alert('Semua field harus diisi!');
        return;
    }

    const postData = {
        user_id: userId.value,
        id: postId.value,
        title: judul.value,
        body: deskripsi.value
    };

    try {
        const response = await axios.post('http://localhost:3000/data', postData, {
            headers: {
                'Authorization': 'Bearer 220320'
            }
        });
        
        console.log('Data berhasil disimpan:', response.data);
        alert(response.data.message);
        
        // Reset form
        userId.value = '';
        postId.value = '';
        judul.value = '';
        deskripsi.value = '';
        
        router.push('/tabs/tab1');
    } catch (error: any) {
    console.error('Error:', error.response?.data);
    alert(error.response?.data?.message || 'Gagal menyimpan data.');
}
};
</script>