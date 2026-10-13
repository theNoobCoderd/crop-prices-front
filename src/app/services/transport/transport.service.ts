import {inject, Injectable} from "@angular/core";
import {HttpClient, HttpParams} from "@angular/common/http";
import {Observable} from "rxjs";
import {environment} from "../../../environments/environment";
import {
	BookingDTO, CreateBookingRequest, CreateRatingRequest, CreateRideRequest, District, RideDTO
} from "../../models/transport.model";

@Injectable({
	providedIn: "root"
})
export class TransportService {
	private _http = inject(HttpClient);

	private readonly _ridesUrl = environment.apiUrl + "/api/v1/transport/rides";
	// Assumed path; the rating endpoint is not defined elsewhere in this app yet.
	private readonly _ratingUrl = environment.apiUrl + "/api/v1/ratings";

	getOpenRides(district: District): Observable<RideDTO[]> {
		return this._http.get<RideDTO[]>(this._ridesUrl, {params: new HttpParams().set("district", district)});
	}

	getMyRides(): Observable<RideDTO[]> {
		return this._http.get<RideDTO[]>(`${this._ridesUrl}/mine`);
	}

	getRide(rideId: string): Observable<RideDTO> {
		return this._http.get<RideDTO>(`${this._ridesUrl}/${rideId}`);
	}

	createRide(request: CreateRideRequest): Observable<RideDTO> {
		return this._http.post<RideDTO>(this._ridesUrl, request);
	}

	departRide(rideId: string): Observable<RideDTO> {
		return this._http.post<RideDTO>(`${this._ridesUrl}/${rideId}/depart`, {});
	}

	completeRide(rideId: string): Observable<RideDTO> {
		return this._http.post<RideDTO>(`${this._ridesUrl}/${rideId}/complete`, {});
	}

	cancelRide(rideId: string): Observable<RideDTO> {
		return this._http.post<RideDTO>(`${this._ridesUrl}/${rideId}/cancel`, {});
	}

	getBookings(rideId: string): Observable<BookingDTO[]> {
		return this._http.get<BookingDTO[]>(`${this._ridesUrl}/${rideId}/bookings`);
	}

	createBooking(rideId: string, request: CreateBookingRequest): Observable<BookingDTO> {
		return this._http.post<BookingDTO>(`${this._ridesUrl}/${rideId}/bookings`, request);
	}

	acceptBooking(rideId: string, bookingId: string): Observable<BookingDTO> {
		return this._http.post<BookingDTO>(`${this._ridesUrl}/${rideId}/bookings/${bookingId}/accept`, {});
	}

	rejectBooking(rideId: string, bookingId: string): Observable<BookingDTO> {
		return this._http.post<BookingDTO>(`${this._ridesUrl}/${rideId}/bookings/${bookingId}/reject`, {});
	}

	cancelBooking(rideId: string, bookingId: string): Observable<BookingDTO> {
		return this._http.post<BookingDTO>(`${this._ridesUrl}/${rideId}/bookings/${bookingId}/cancel`, {});
	}

	rateUser(request: CreateRatingRequest): Observable<unknown> {
		return this._http.post(this._ratingUrl, request);
	}
}
