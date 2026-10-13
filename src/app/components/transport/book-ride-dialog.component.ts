import {Component, inject} from "@angular/core";
import {FormBuilder, ReactiveFormsModule, Validators} from "@angular/forms";
import {MAT_DIALOG_DATA, MatDialogModule, MatDialogRef} from "@angular/material/dialog";
import {MatButtonModule} from "@angular/material/button";
import {MatFormFieldModule} from "@angular/material/form-field";
import {MatInputModule} from "@angular/material/input";
import {MatSelectModule} from "@angular/material/select";
import {CurrencyPipe} from "@angular/common";
import {CreateBookingRequest, District, RideDTO} from "../../models/transport.model";
import {DISTRICTS, districtLabel} from "./transport.constants";

@Component({
	selector: "app-book-ride-dialog",
	imports: [ReactiveFormsModule, MatDialogModule, MatButtonModule, MatFormFieldModule, MatInputModule, MatSelectModule, CurrencyPipe],
	template: `
		<h2 mat-dialog-title>Book space</h2>
		<form [formGroup]="form" (ngSubmit)="submit()">
			<mat-dialog-content class="dialog-form">
				<mat-form-field>
					<mat-label>Weight (kg) — max {{ ride.availableCapacityKg }}</mat-label>
					<input matInput type="number" formControlName="weightKg" min="1" [max]="ride.availableCapacityKg">
					@if (form.controls.weightKg.hasError("required")) { <mat-error>Weight is required</mat-error> }
					@if (form.controls.weightKg.hasError("min")) { <mat-error>Must be greater than 0</mat-error> }
					@if (form.controls.weightKg.hasError("max")) { <mat-error>Only {{ ride.availableCapacityKg }} kg available</mat-error> }
				</mat-form-field>
				<mat-form-field>
					<mat-label>Goods description</mat-label>
					<input matInput formControlName="goodsDescription">
					<mat-error>Description is required</mat-error>
				</mat-form-field>
				<mat-form-field>
					<mat-label>Pickup district</mat-label>
					<mat-select formControlName="district">
						@for (d of districts; track d) { <mat-option [value]="d">{{ label(d) }}</mat-option> }
					</mat-select>
				</mat-form-field>
				<mat-form-field>
					<mat-label>Pickup locality</mat-label>
					<input matInput formControlName="locality">
					<mat-error>Locality is required</mat-error>
				</mat-form-field>
				<mat-form-field>
					<mat-label>Notes</mat-label>
					<textarea matInput rows="2" formControlName="notes"></textarea>
				</mat-form-field>
				<div class="total">Total: <strong>Rs {{ total | currency: "":"":"1.0-2" }}</strong></div>
			</mat-dialog-content>
			<mat-dialog-actions align="end">
				<button mat-button type="button" mat-dialog-close>Cancel</button>
				<button mat-flat-button color="primary" type="submit" [disabled]="form.invalid">Book</button>
			</mat-dialog-actions>
		</form>
	`,
	styles: [`
		.dialog-form { display: flex; flex-flow: column nowrap; gap: 0.25rem; min-width: min(90vw, 320px); }
		.total { padding-top: 0.5rem; font-size: 16px; }
	`]
})
export class BookRideDialogComponent {
	ride: RideDTO = inject<{ ride: RideDTO; defaultDistrict: District }>(MAT_DIALOG_DATA).ride;
	private _data = inject<{ ride: RideDTO; defaultDistrict: District }>(MAT_DIALOG_DATA);
	private _ref = inject(MatDialogRef<BookRideDialogComponent, CreateBookingRequest>);

	districts = DISTRICTS;
	label = districtLabel;

	form = inject(FormBuilder).nonNullable.group({
		weightKg: [null as number | null, [Validators.required, Validators.min(1), Validators.max(this.ride.availableCapacityKg)]],
		goodsDescription: ["", Validators.required],
		district: [this._data.defaultDistrict, Validators.required],
		locality: ["", Validators.required],
		notes: [""]
	});

	get total(): number {
		return (this.form.controls.weightKg.value ?? 0) * this.ride.pricePerKg;
	}

	submit(): void {
		if (this.form.invalid) {
			return;
		}
		const v = this.form.getRawValue();
		const request: CreateBookingRequest = {
			weightKg: v.weightKg as number,
			goodsDescription: v.goodsDescription,
			pickupPoint: {district: v.district, locality: v.locality},
			notes: v.notes
		};
		this._ref.close(request);
	}
}
