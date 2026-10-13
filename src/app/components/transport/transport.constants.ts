import {BookingStatus, District, RideStatus, VehicleType} from "../../models/transport.model";

export const DISTRICTS = Object.values(District);
export const VEHICLE_TYPES = Object.values(VehicleType);

export function districtLabel(value: string): string {
	return value.split("_").map(w => w.charAt(0) + w.slice(1).toLowerCase()).join(" ");
}

export function statusClass(status: RideStatus | BookingStatus): string {
	return "status-" + status.toLowerCase();
}
