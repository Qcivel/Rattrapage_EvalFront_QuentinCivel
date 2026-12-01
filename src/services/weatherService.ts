export class WeatherService {

    async searchCity(query:string){
        try{
            const response = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=5&language=fr`);
            const data = await response.json();
            return data.results
        }catch(error){
            console.error("Erreur lors de la récupération de l'API geocoding:",error)
        }
    }

    async getWeather(lat:number,lng:number){
        try{
            const response = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current_weather=true`);
            const data = await response.json();
            localStorage.setItem(`Méteo${lat}${lng}`,JSON.stringify(data));
            return data;
        }catch(error){
            console.error("Erreur lors de la récupération de l'API meteo")
        }
    }

    async getCachedWeather(lat:number,lng:number){
       const save =  localStorage.getItem(`Méteo${lat}${lng}`);
       if (save=== null) {
            return null;
       }else{
            return JSON.parse(save);
       }
    }

    getUnit(): "C" | "F" {
        return (localStorage.getItem("weatherUnit") as "C" | "F") ?? "C";
    }

    setUnit(unit: "C" | "F"): void {
        localStorage.setItem("weatherUnit", unit);
    }
}

export function weatherCodeToLabel(code: number): string {
    if (code === 0) return "☀️ Ciel dégagé";
    if ([1, 2, 3].includes(code)) return "⛅ Partiellement nuageux";
    if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) return "🌧️ Pluie";
    if ([71, 73, 75, 77, 85, 86].includes(code)) return "❄️ Neige";
    if ([95, 96, 99].includes(code)) return "⛈️ Orage";
    return "Météo inconnue";
}

export function convertTemperature(celsius: number, unit: "C" | "F"): number {
    return unit === "F" ? Math.round(celsius * 9 / 5 + 32) : Math.round(celsius);
}