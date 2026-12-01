<template>
    <div class="mx-auto max-w-2xl p-4 md:p-8">
        <h1 class="text-3xl font-bold text-center mb-6">Dashboard</h1>

        <AddTrip :search-results="searchResults" :is-submitting="isSubmitting" @search="handleSearch"
            @add-trip="handleAddTrip" />

        <div v-if="addError" class="alert alert-error text-sm mb-4">{{ addError }}</div>

        <div class="flex justify-end gap-2 mb-4">
            <div class="join">
                <button class="btn btn-sm join-item" :class="{ 'btn-active': unit === 'C' }"
                    @click="handleSetUnit('C')">°C</button>
                <button class="btn btn-sm join-item" :class="{ 'btn-active': unit === 'F' }"
                    @click="handleSetUnit('F')">°F</button>
            </div>
        </div>

        <div v-if="loading" class="text-center py-12">Chargement des voyages...</div>
        <div v-else-if="myTrips.length === 0" class="alert alert-warning">Aucun voyage enregistré pour le moment.</div>
        <div v-else class="space-y-4">
            <TripCard v-for="trip in myTrips" :key="trip.id" :trip="trip"
                :weather="trip.id ? weatherByTrip[trip.id] : undefined"
                :weather-error="trip.id ? weatherErrorByTrip[trip.id] : false" :unit="unit"
                @delete="handleDeleteTrip" />
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { auth } from '../../services/firebase';
import TripService from '../../services/tripService';
import { WeatherService } from '../../services/weatherService';
import AddTrip from '../../components/AddTrip.vue';
import TripCard from '../../components/TripCard.vue';
import type { Trip } from '../../types/trip';
import type { GeoCity } from '../../types/geoCity';
import type { WeatherData } from '../../types/weatherData';

const weatherService = new WeatherService();
const userId = auth.currentUser!.uid;

const myTrips = ref<Trip[]>([]);
const loading = ref(true);

const searchResults = ref<GeoCity[]>([]);
const isSubmitting = ref(false);
const addError = ref("");

const weatherByTrip = ref<Record<string, WeatherData>>({});
const weatherErrorByTrip = ref<Record<string, boolean>>({});

const unit = ref<"C" | "F">(weatherService.getUnit());

let unsubscribeTrips: () => void;

// Récupère la liste des voyages
function loadTrips() {
    unsubscribeTrips = TripService.getUserTrips(userId, (snapshot) => {
        const data = snapshot.val();
        myTrips.value = data ? Object.keys(data).map((id) => ({ id, ...data[id] })) : [];
        loading.value = false;
        myTrips.value.forEach(loadWeatherForTrip);
    });
}
// Récupère la ville choisi par l'utilisateur
async function handleSearch(query: string) {
    searchResults.value = query.trim().length < 2 ? [] : (await weatherService.searchCity(query)) ?? [];
}
// Récupère la méteo de la ville choisi
async function loadWeatherForTrip(trip: Trip) {
    if (!trip.id || weatherByTrip.value[trip.id]) return;

    const raw = (await weatherService.getWeather(trip.latitude, trip.longitude))
        ?? (await weatherService.getCachedWeather(trip.latitude, trip.longitude));

    if (raw?.current_weather) {
        weatherByTrip.value[trip.id] = {
            temperature: raw.current_weather.temperature,
            windSpeed: raw.current_weather.windspeed,
            weatherCode: raw.current_weather.weathercode,
            updatedAt: Date.now(),
        };
    } else {
        weatherErrorByTrip.value[trip.id] = true;
    }
}

async function handleAddTrip(trip: Omit<Trip, 'id'>) {
    isSubmitting.value = true;
    addError.value = "";
    try {
        await TripService.addTrip(userId, trip);
    } catch (error) {
        console.error("Erreur lors de l'ajout du voyage :", error);
        addError.value = "Impossible d'ajouter le voyage. Réessaie.";
    } finally {
        isSubmitting.value = false;
    }
}

async function handleDeleteTrip(tripId: string) {
    await TripService.deleteTrip(userId, tripId).catch((error) => console.error("Erreur suppression :", error));
}

function handleSetUnit(newUnit: "C" | "F") {
    weatherService.setUnit(newUnit);
    unit.value = newUnit;
}

onMounted(loadTrips);
onUnmounted(() => unsubscribeTrips?.());
</script>