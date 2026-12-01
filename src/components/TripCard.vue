<template>
    <div class="card bg-base-200 shadow p-4">
        <h3 class="font-bold text-lg">{{ trip.cityName }} ({{ trip.country }})</h3>
        <p class="text-sm opacity-70">{{ new Date(trip.startDate).toLocaleDateString('fr-FR') }}</p>
        <p class="whitespace-pre-line">{{ trip.notes }}</p>

        <div v-if="weather" class="text-sm mt-2">
            {{ weatherCodeToLabel(weather.weatherCode) }} —
            {{ convertTemperature(weather.temperature, unit) }}°{{ unit }} — 💨 {{ weather.windSpeed }} km/h
        </div>
        <div v-else-if="weatherError" class="text-sm text-error mt-2">Météo indisponible</div>
        <div v-else class="text-sm opacity-60 mt-2">Météo...</div>

        <button class="btn btn-error btn-sm mt-2" @click="emit('delete', trip.id!)">Supprimer</button>
    </div>
</template>

<script setup lang="ts">
import type { Trip } from '../types/trip';
import type { WeatherData } from '../types/weatherData';
import { weatherCodeToLabel, convertTemperature } from '../services/weatherService';

defineProps<{
    trip: Trip;
    weather?: WeatherData;
    weatherError?: boolean;
    unit: "C" | "F";
}>();

const emit = defineEmits<{
    delete: [tripId: string];
}>();
</script>