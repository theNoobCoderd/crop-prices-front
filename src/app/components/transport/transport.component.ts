import {Component, inject, OnDestroy, OnInit} from "@angular/core";
import {CurrencyPipe, DatePipe} from "@angular/common";
import {FormBuilder, FormsModule, ReactiveFormsModule, Validators, AbstractControl, ValidationErrors} from "@angular/forms";
import {MatTabsModule} from "@angular/material/tabs";
import {MatDialog} from "@angular/material/dialog";
import {MatSnackBar} from "@angular/material/snack-bar";
import {MatButtonModule} from "@angular/material/button";
import {MatFormFieldModule} from "@angular/material/form-field";
import {MatInputModule} from "@angular/material/input";
import {MatSelectModule} from "@angular/material/select";
import {Observable, Subject, takeUntil} from "rxjs";
import {TransportService} from "../../services/transport/transport.service";
import {UserService} from "../../services/user/user.service";
import {
	BookingDTO, BookingStatus, CreateRideRequest, District, RatingRole, RideDTO, RideStatus, TransportUserDTO
} from "../../models/transport.model";
import {DISTRICTS, districtLabel, statusClass, VEHICLE_TYPES} from "./transport.constants";
import {BookRideDialogComponent} from "./book-ride-dialog.component";
import {RateDialogComponent} from "./rate-dialog.component";
import {MatDialogComponent} from "../lib/mat-dialog/mat-dialog.component";

function futureDate(control: AbstractControl): ValidationErrors | null {
	if (!control.value) {
		return null;
	}
	return new Date(control.value).getTime() > Date.now() ? null : {past: true};
}

@Component({
	selector: "app-transport",
	imports: [
		DatePipe, CurrencyPipe, FormsModule, ReactiveFormsModule, MatTabsModule, MatButtonModule,
		MatFormFieldModule, MatInputModule, MatSelectModule
	],
	templateUrl: "./transport.component.html",
	styleUrl: "./transport.component.less"
})
export class TransportComponent implements OnInit, OnDestroy {
	private _transport = inject(TransportService);
	private _userService = inject(UserService);
	private _snackBar = inject(MatSnackBar);
	private _dialog = inject(MatDialog);
	private _fb = inject(FormBuilder);
	private _destroy$ = new Subject<void>();

	readonly districts = DISTRICTS;
	readonly vehicleTypes = VEHICLE_TYPES;
	readonly label = districtLabel;
	readonly statusClass = statusClass;
	readonly RideStatus = RideStatus;
	readonly BookingStatus = BookingStatus;

	selectedDistrict: District = District.PORT_LOUIS;
	rides: RideDTO[] = [];
	myRides: RideDTO[] = [];
	loadingRides = false;
	loadingMine = false;
	selectedTab = 0;

	expanded = new Set<string>();
	bookings = new Map<string, BookingDTO[]>();

	form = this._fb.nonNullable.group({
		originDistrict: [District.PORT_LOUIS, Validators.required],
		originLocality: ["", Validators.required],
		destDistrict: [District.PORT_LOUIS, Validators.required],
		destLocality: ["", Validators.required],
		departureTime: ["", [Validators.required, futureDate]],
		vehicleType: [VEHICLE_TYPES[0], Validators.required],
		totalCapacityKg: [null as number | null, [Validators.required, Validators.min(1)]],
		pricePerKg: [null as number | null, [Validators.required, Validators.min(0)]],
		notes: [""]
	});

	get currentUserId(): string | undefined {
		return this._userService.currentUser$.getValue()?.id;
	}

	get isLoggedIn(): boolean {
		return !!this.currentUserId;
	}

	ngOnInit(): void {
		this.selectedDistrict = this._defaultDistrict();
		this.form.patchValue({originDistrict: this.selectedDistrict});
		this.loadRides();
		this.userChanges();
	}

	ngOnDestroy(): void {
		this._destroy$.next();
		this._destroy$.complete();
	}

	loadRides(): void {
		this.loadingRides = true;
		this._transport.getOpenRides(this.selectedDistrict).pipe(takeUntil(this._destroy$)).subscribe({
			next: rides => {
				this.rides = rides;
				this.loadingRides = false;
			},
			error: err => {
				this.loadingRides = false;
				this._showError(err);
			}
		});
	}

	loadMine(): void {
		if (!this.isLoggedIn) {
			return;
		}
		this.loadingMine = true;
		this._transport.getMyRides().pipe(takeUntil(this._destroy$)).subscribe({
			next: rides => {
				this.myRides = rides;
				this.loadingMine = false;
			},
			error: err => {
				this.loadingMine = false;
				this._showError(err);
			}
		});
	}

	onTabChange(index: number): void {
		this.selectedTab = index;
		if (index > 0 && this._requireLogin() && index === 2) {
			this.loadMine();
		}
	}

	// Find a ride -----------------------------------------------------------

	capacityPercent(ride: RideDTO): number {
		return ride.totalCapacityKg > 0 ? Math.round((ride.availableCapacityKg / ride.totalCapacityKg) * 100) : 0;
	}

	stars(user: TransportUserDTO): string {
		const n = Math.round(user.averageRating || 0);
		return "?".repeat(n) + "?".repeat(5 - n);
	}

	isMine(ride: RideDTO): boolean {
		return ride.driver.id === this.currentUserId;
	}

	canBook(ride: RideDTO): boolean {
		return ride.status === RideStatus.OPEN && ride.availableCapacityKg > 0 && !this.isMine(ride);
	}

	bookSpace(ride: RideDTO): void {
		if (!this._requireLogin()) {
			return;
		}
		this._dialog.open(BookRideDialogComponent, {data: {ride, defaultDistrict: this.selectedDistrict}})
			.afterClosed().subscribe(request => {
				if (!request) {
					return;
				}
				this._transport.createBooking(ride.id, request).subscribe({
					next: () => {
						this._toast("Booking requested");
						this.loadRides();
						if (this.expanded.has(ride.id)) {
							this.loadBookings(ride.id);
						}
					},
					error: err => this._showError(err)
				});
			});
	}

	toggleDetails(ride: RideDTO): void {
		if (this.expanded.has(ride.id)) {
			this.expanded.delete(ride.id);
			return;
		}
		if (!this._requireLogin()) {
			return;
		}
		this.expanded.add(ride.id);
		this.loadBookings(ride.id);
	}

	loadBookings(rideId: string): void {
		this._transport.getBookings(rideId).pipe(takeUntil(this._destroy$)).subscribe({
			next: list => this.bookings.set(rideId, list),
			error: err => this._showError(err)
		});
	}

	myBookings(rideId: string): BookingDTO[] {
		return (this.bookings.get(rideId) ?? []).filter(b => b.passenger.id === this.currentUserId);
	}

	// Post a ride -----------------------------------------------------------

	postRide(): void {
		if (!this._requireLogin()) {
			return;
		}
		if (this.form.invalid) {
			this.form.markAllAsTouched();
			this._toast("Please fill in required fields");
			return;
		}
		const v = this.form.getRawValue();
		const request: CreateRideRequest = {
			origin: {district: v.originDistrict, locality: v.originLocality},
			destination: {district: v.destDistrict, locality: v.destLocality},
			departureTime: v.departureTime.length === 16 ? v.departureTime + ":00" : v.departureTime,
			vehicleType: v.vehicleType,
			totalCapacityKg: v.totalCapacityKg as number,
			pricePerKg: v.pricePerKg as number,
			notes: v.notes
		};
		this._transport.createRide(request).subscribe({
			next: () => {
				this._toast("Ride posted");
				this.form.reset({
					originDistrict: v.originDistrict, destDistrict: v.destDistrict, vehicleType: v.vehicleType,
					originLocality: "", destLocality: "", departureTime: "", notes: ""
				});
				this.selectedTab = 2;
				this.loadMine();
			},
			error: err => this._showError(err)
		});
	}

	// My rides --------------------------------------------------------------

	toggleMine(ride: RideDTO): void {
		if (this.expanded.has(ride.id)) {
			this.expanded.delete(ride.id);
		} else {
			this.expanded.add(ride.id);
			this.loadBookings(ride.id);
		}
	}

	rideAction(ride: RideDTO, action: "depart" | "complete" | "cancel"): void {
		const call: Observable<RideDTO> = action === "depart" ? this._transport.departRide(ride.id)
			: action === "complete" ? this._transport.completeRide(ride.id) : this._transport.cancelRide(ride.id);
		call.subscribe({
			next: updated => {
				this._replaceRide(updated);
				this._toast(`Ride ${updated.status.toLowerCase()}`);
			},
			error: err => this._showError(err)
		});
	}

	canDepart(ride: RideDTO): boolean {
		return ride.status === RideStatus.OPEN;
	}

	canComplete(ride: RideDTO): boolean {
		return ride.status === RideStatus.DEPARTED;
	}

	canCancelRide(ride: RideDTO): boolean {
		return ride.status === RideStatus.OPEN || ride.status === RideStatus.DEPARTED;
	}

	bookingAction(ride: RideDTO, booking: BookingDTO, action: "accept" | "reject" | "cancel"): void {
		const call = action === "accept" ? this._transport.acceptBooking(ride.id, booking.id)
			: action === "reject" ? this._transport.rejectBooking(ride.id, booking.id)
				: this._transport.cancelBooking(ride.id, booking.id);
		call.subscribe({
			next: () => {
				this._toast(`Booking ${action}${action === "cancel" ? "led" : "ed"}`);
				this.loadBookings(ride.id);
				this._refreshRide(ride.id);
			},
			error: err => this._showError(err)
		});
	}

	canRate(ride: RideDTO, booking: BookingDTO): boolean {
		return ride.status === RideStatus.COMPLETED && booking.status === BookingStatus.ACCEPTED;
	}

	// Driver rates passenger; passenger rates driver
	rate(ride: RideDTO, user: TransportUserDTO, role: RatingRole): void {
		this._dialog.open(RateDialogComponent, {data: {name: user.username}}).afterClosed().subscribe(result => {
			if (!result) {
				return;
			}
			this._transport.rateUser({rideId: ride.id, ratedUserId: user.id, role, score: result.score, comment: result.comment})
				.subscribe({
					next: () => this._toast("Thanks for your rating"),
					error: err => this._showError(err)
				});
		});
	}

	// Internals -------------------------------------------------------------

	private userChanges(): void {
		this._userService.currentUser$.pipe(takeUntil(this._destroy$)).subscribe(() => {
			if (this.selectedTab === 2) {
				this.loadMine();
			}
		});
	}

	private _refreshRide(rideId: string): void {
		this._transport.getRide(rideId).subscribe({next: r => this._replaceRide(r)});
	}

	private _replaceRide(updated: RideDTO): void {
		this.myRides = this.myRides.map(r => r.id === updated.id ? updated : r);
		this.rides = this.rides.map(r => r.id === updated.id ? updated : r);
	}

	private _defaultDistrict(): District {
		const region = this._userService.currentUser$.getValue()?.region?.toUpperCase().replace(/[\s-]+/g, "_");
		return this.districts.find(d => d === region) ?? District.PORT_LOUIS;
	}

	private _requireLogin(): boolean {
		if (this.isLoggedIn) {
			return true;
		}
		this._dialog.open(MatDialogComponent, {data: {message: "You must be logged in to use this feature.", header: "Login"}});
		return false;
	}

	private _toast(message: string): void {
		this._snackBar.open(message, "x", {duration: 2500, verticalPosition: "top"});
	}

	private _showError(err: any): void {
		const message = err?.error?.message ?? (typeof err?.error === "string" ? err.error : null) ?? err?.message ?? "Something went wrong";
		this._snackBar.open(message, "x", {duration: 4000, verticalPosition: "top"});
	}
}

