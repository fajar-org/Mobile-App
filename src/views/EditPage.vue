<template>
    <ion-page>
        <ion-header>
            <ion-toolbar>
                <ion-title>Ubah Data</ion-title>
            </ion-toolbar>
        </ion-header>
        <ion-content :fullscreen="true">
            <ion-header collapse="condense">
                <ion-toolbar>
                    <ion-title size="large">edit data</ion-title>
                </ion-toolbar>
            </ion-header>
            <ion-list>
                <ion-item>
                    <ion-input v-model="userId" label-placement="floating" label="User ID"></ion-input>
                </ion-item>
                <ion-item>
                    <ion-input v-model="postId" label-placement="floating" label="Post Id"></ion-input>
                </ion-item>
                <ion-item>
                    <ion-input v-model="title" label-placement="floating" label="judul"></ion-input>
                </ion-item>
                <ion-item>
                    <ion-input v-model="body" label-placement="floating" label="deskripsi"></ion-input>
                </ion-item>
                <ion-button color="medium" expand="block" size="small" @click="submitform">Simpan Data</ion-button>
                <ion-button color="medium" expand="block" size="small" @click="() => router.push('/tabs/tab1')">Kembali
                    ke tab Data</ion-button>
            </ion-list>
        </ion-content>
    </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonInput, IonButton, IonList, IonItem } from '@ionic/vue';
import axios from 'axios';
import { ref, onMounted } from 'vue'; // <-- Pastikan onMounted di-import
import { useRouter, useRoute } from 'vue-router';

// Variabel untuk menampung data
const userId = ref('');
const title = ref('');
const body = ref('');
const postId = ref(''); 

const route = useRoute();
const router = useRouter();

// Pastikan Anda mendapatkan Token otorisasi (Contoh statis, Anda harus mengimplementasikan mekanisme autentikasi nyata)
// Ganti dengan cara Anda menyimpan/mengambil token (misalnya dari Local Storage)
const STATIC_TOKEN = '220320'; 

// Fungsi untuk mengambil data saat halaman dimuat
const fetchDataToEdit = () => {
    // Ambil ID dari URL
    const id = route.params.id;

    // Pastikan ID ada
    if (!id) {
        console.error('ID Post tidak ditemukan di URL');
        return;
    }

    // Perbaikan URL: pastikan ada '/' sebelum ID.
    // Tambahkan header Authorization
    axios.get(`http://localhost:3000/data/${id}`, {
        headers: {
            'Authorization': `Bearer ${STATIC_TOKEN}` // Ganti dengan token dinamis
        }
    })
   // Kode yang lebih bersih setelah server dipastikan mengembalikan objek tunggal
.then(response => {
    const post = response.data; // Server sekarang mengembalikan objek tunggal
    
    userId.value = post.user_id; // OK: Mengambil dari kolom DB user_id
    postId.value = post.id;
    title.value = post.title;
    body.value = post.body;
})
    .catch(error => {
        console.error('Gagal mengambil data untuk diubah:', error);
        alert('Gagal mengambil data untuk diubah: ' + (error.response?.data?.message || error.message));
    });
};

// Fungsi untuk mengirim perubahan data ke server
const submitform = () => {
    const idToUpdate = route.params.id;

    // Data yang akan dikirim (POST/PUT body)
    const postData = {
        user_id: userId.value, // <-- Sesuaikan dengan kolom server Anda: user_id
        id: postId.value,
        title: title.value,
        body: body.value
        // Tidak perlu mengirim postId di body, karena sudah ada di URL
    };
    
    // Perbaikan URL: pastikan ada '/' sebelum ID dan tambahkan header Authorization
    axios.put(`http://localhost:3000/data/${idToUpdate}`, postData, {
        headers: {
            'Authorization': `Bearer ${STATIC_TOKEN}` // Ganti dengan token dinamis
        }
    })
    .then(response => {
        console.log('Data berhasil ubah:', response.data);
        alert('Data berhasil diubah');
        router.push('/tabs/tab1'); // Kembali setelah berhasil
    })
    .catch(error => {
        console.error('Gagal mengubah data:', error);
        alert('Gagal mengubah data: ' + (error.response?.data?.message || error.message));
    });
};

// Panggil fungsi pengambilan data saat komponen dimuat
onMounted(() => {
    fetchDataToEdit();
});
</script>