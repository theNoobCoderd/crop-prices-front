import {Component, inject} from "@angular/core";
import {FormBuilder, ReactiveFormsModule, Validators} from "@angular/forms";
import {MAT_DIALOG_DATA, MatDialogModule, MatDialogRef} from "@angular/material/dialog";
import {MatButtonModule} from "@angular/material/button";
import {MatFormFieldModule} from "@angular/material/form-field";
import {MatInputModule} from "@angular/material/input";
import {MatSelectModule} from "@angular/material/select";

@Component({
	selector: "app-rate-dialog",
	imports: [ReactiveFormsModule, MatDialogModule, MatButtonModule, MatFormFieldModule, MatInputModule, MatSelectModule],
	template: `
		<h2 mat-dialog-title>Rate {{ data.name }}</h2>
		<form [formGroup]="form" (ngSubmit)="submit()">
			<mat-dialog-content class="dialog-form">
				<mat-form-field>
					<mat-label>Score</mat-label>
					<mat-select formControlName="score">
						@for (s of [5, 4, 3, 2, 1]; track s) { <mat-option [value]="s">{{ "?".repeat(s) }} ({{ s }})</mat-option> }
					</mat-select>
				</mat-form-field>
				<mat-form-field>
					<mat-label>Comment</mat-label>
					<textarea matInput rows="3" formControlName="comment"></textarea>
				</mat-form-field>
			</mat-dialog-content>
			<mat-dialog-actions align="end">
				<button mat-button type="button" mat-dialog-close>Cancel</button>
				<button mat-flat-button color="primary" type="submit" [disabled]="form.invalid">Submit</button>
			</mat-dialog-actions>
		</form>
	`,
	styles: [`.dialog-form { display: flex; flex-flow: column nowrap; min-width: min(90vw, 300px); }`]
})
export class RateDialogComponent {
	data = inject<{ name: string }>(MAT_DIALOG_DATA);
	private _ref = inject(MatDialogRef<RateDialogComponent, { score: number; comment: string }>);

	form = inject(FormBuilder).nonNullable.group({
		score: [5, [Validators.required, Validators.min(1), Validators.max(5)]],
		comment: [""]
	});

	submit(): void {
		if (this.form.valid) {
			this._ref.close(this.form.getRawValue());
		}
	}
}
