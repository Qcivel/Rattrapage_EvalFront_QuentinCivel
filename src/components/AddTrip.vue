<template>
    <form @submit.prevent="submitTrip" class="card bg-base-100 shadow-xl p-6 space-y-4 mb-8">
        <h2 class="text-xl font-semibold">Planifier un voyage</h2>

        <div class="form-control relative">
            <label class="label" for="ville"><span class="label-text">Ville</span></label>
            <input id="ville" type="text" v-model="myCity" @input="handleCityInput" placeholder="Toulouse"
                class="input input-bordered w-full" autocomplete="off" required>
            <ul v-if="searchResults.length > 0" class="menu bg-base-100 shadow-xl rounded-box mt-1 border border-base-300">
                <li v-for="city in searchResults" :key="city.id">
                    <a @click="selectCity(city)">{{ city.name }} — {{ city.country }}</a>
                </li>
            </ul>
        </div>

        <div class="form-control">
            <label class="label" for="date"><span class="label-text">Date</span></label>
            <input id="date" type="date" v-model="myDate" class="input input-bordered w-full" required>
        </div>

        <div class="form-control">
            <label class="label" for="notes"><span class="label-text">Notes</span></label>
            <textarea id="notes" v-model="myNotes" class="textarea textarea-bordered w-full"></textarea>
        </div>

        <div v-if="localError" class="alert alert-error text-sm">{{ localError }}</div>

        <button type="submit" class="btn btn-primary w-full" :disabled="isSubmitting">
            <span v-if="isSubmitting" class="loading loading-spinner loading-sm"></span>
            Ajouter
        </button>
    </form>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import type { GeoCity } from '../types/geoCity';
import type { Trip } from '../types/trip';

defineProps<{
    searchResults: GeoCity[];
    isSubmitting: boolean;
}>();

const emit = defineEmits<{
    search: [query: string];
    addTrip: [trip: Omit<Trip, 'id'>];
}>();

const myCity = ref("");
const myDate = ref("");
const myNotes = ref("");
const selectedCity = ref<GeoCity | null>(null);
const localError = ref("");

function handleCityInput() {
    selectedCity.value = null;
    emit('search', myCity.value.trim().length < 2 ? '' : myCity.value);
}

function selectCity(city: GeoCity) {
    selectedCity.value = city;
    myCity.value = `${city.name} (${city.country})`;
}

function submitTrip() {
    if (!selectedCity.value) {
        localError.value = "Sélectionne une ville dans la liste de suggestions.";
        return;
    }
    localError.value = "";

    emit('addTrip', {
        cityName: selectedCity.value.name,
        latitude: selectedCity.value.latitude,
        longitude: selectedCity.value.longitude,
        country: selectedCity.value.country,
        startDate: new Date(myDate.value).getTime(),
        notes: myNotes.value,
        createdAt: new Date().toISOString(),
    });

    myCity.value = "";
    myDate.value = "";
    myNotes.value = "";
    selectedCity.value = null;
}
</script>