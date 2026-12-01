import { database } from "./firebase.ts";
import { ref, push, remove, onValue } from "firebase/database";
import type { Trip } from "../types/trip.ts";

class TripService {

    getUserTrips(userId: string, callback: (snapshot: any) => void) {
        return onValue(ref(database, `users/${userId}/trips`), callback);
    }

    addTrip(userId: string, trip: Trip) {
        return push(ref(database, `users/${userId}/trips`), trip);
    }

    deleteTrip(userId: string, tripId: string) {
        return remove(ref(database, `users/${userId}/trips/${tripId}`));
    }
}

export default new TripService();