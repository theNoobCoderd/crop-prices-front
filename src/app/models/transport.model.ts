export enum District {
	BLACK_RIVER = "BLACK_RIVER",
	FLACQ = "FLACQ",
	GRAND_PORT = "GRAND_PORT",
	MOKA = "MOKA",
	PAMPLEMOUSSES = "PAMPLEMOUSSES",
	PLAINES_WILHEMS = "PLAINES_WILHEMS",
	PORT_LOUIS = "PORT_LOUIS",
	RIVIERE_DU_REMPART = "RIVIERE_DU_REMPART",
	SAVANNE = "SAVANNE",
	RODRIGUES = "RODRIGUES"
}

export enum VehicleType {
	PICKUP = "PICKUP",
	VAN = "VAN",
	SMALL_TRUCK = "SMALL_TRUCK",
	LARGE_TRUCK = "LARGE_TRUCK",
	REFRIGERATED_TRUCK = "REFRIGERATED_TRUCK"
}

export enum RideStatus {
	OPEN = "OPEN",
	DEPARTED = "DEPARTED",
	COMPLETED = "COMPLETED",
	CANCELLED = "CANCELLED"
}

export enum BookingStatus {
	PENDING = "PENDING",
	ACCEPTED = "ACCEPTED",
	REJECTED = "REJECTED",
	CANCELLED = "CANCELLED"
}

export type RatingRole = "DRIVER" | "PASSENGER";

export interface GeoLocationDTO {
	district: District;
	locality: string;
	latitude?: number;
	longitude?: number;
}

export interface TransportUserDTO {
	id: string;
	username: string;
	completedRidesAsDriver: number;
	completedRidesAsPassenger: number;
	averageRating: number;
	totalRatings: number;
}

export interface RideDTO {
	id: string;
	driver: TransportUserDTO;
	origin: GeoLocationDTO;
	destination: GeoLocationDTO;
	departureTime: string;
	vehicleType: VehicleType;
	totalCapacityKg: number;
	availableCapacityKg: number;
	pricePerKg: number;
	status: RideStatus;
	notes: string;
	createdDate: string;
}

export interface BookingDTO {
	id: string;
	rideId: string;
	passenger: TransportUserDTO;
	weightKg: number;
	goodsDescription: string;
	pickupPoint: GeoLocationDTO;
	totalPrice: number;
	status: BookingStatus;
	notes: string;
	createdDate: string;
}

export interface CreateRideRequest {
	origin: GeoLocationDTO;
	destination: GeoLocationDTO;
	departureTime: string;
	vehicleType: VehicleType;
	totalCapacityKg: number;
	pricePerKg: number;
	notes: string;
}

export interface CreateBookingRequest {
	weightKg: number;
	goodsDescription: string;
	pickupPoint: GeoLocationDTO;
	notes: string;
}

export interface CreateRatingRequest {
	rideId: string;
	ratedUserId: string;
	role: RatingRole;
	score: number;
	comment: string;
}
