import {Component, inject, OnInit} from "@angular/core";
import {Router} from "@angular/router";
import {AuthService} from "../../../services/authentication/auth.service";
import {AsyncPipe} from "@angular/common";
import {NavigationPage} from "../../../models/navigation-page.enum";
import {PagesService} from "../../../services/pages.service";
import {UserService} from "../../../services/user/user.service";
import {LoginTopComponent} from "../../top-bar/login-top/login-top.component";

@Component({
    selector: "app-main-nav",
	imports: [
		AsyncPipe,
		LoginTopComponent
	],
    templateUrl: "./main-nav.component.html",
    styleUrl: "./main-nav.component.less"
})
export class MainNavComponent implements OnInit {
	router = inject(Router);
	authService = inject(AuthService);
	pagesService = inject(PagesService);
	userService = inject(UserService);

	ngOnInit(): void {
		// Keep deep links (e.g. /admin/usage); only default to the listing on the root URL
		if (window.location.pathname === "/" || window.location.pathname === "") {
			this.router.navigate(["/page1"], { skipLocationChange: true });
		}
	}

	get isAdmin(): boolean {
		return !!this.userService.currentUser$.getValue()?.roles?.includes("ROLE_ADMIN");
	}

	navToApiUsage(): void {
		this.router.navigate(["/admin/usage"], { skipLocationChange: true });
	}

	navToListing() : void {
		this.pagesService.changePageTo(NavigationPage.LISTING);
		this.router.navigate(["/page1"], { skipLocationChange: true });
	}

	navToMarketplace() : void {
		this.pagesService.changePageTo(NavigationPage.MARKETPLACE);

		this.router.navigate(["/page2"], { skipLocationChange: true });
	}

	navToHistoric(): void {
		this.pagesService.changePageTo(NavigationPage.STATS);

		this.router.navigate(["/page7"], { skipLocationChange: true });
	}

	navToHistoricWithParam(): void {
		this.pagesService.changePageTo(NavigationPage.STATS);

		this.router.navigate(["/page7"], { skipLocationChange: true });
	}

	navToLogin() : void {
		this.pagesService.changePageTo(NavigationPage.LOGIN);

		this.router.navigate(["/page4"], { skipLocationChange: true });
	}

	navToProfile() : void {
		this.pagesService.changePageTo(NavigationPage.PROFILE);
	}

	protected readonly NavigationPage = NavigationPage;
}
