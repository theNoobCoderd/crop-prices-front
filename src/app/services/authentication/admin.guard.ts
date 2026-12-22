import {inject} from "@angular/core";
import {CanActivateFn, Router} from "@angular/router";
import {Auth, authState} from "@angular/fire/auth";
import {catchError, map, of, switchMap, take} from "rxjs";
import {UserService} from "../user/user.service";

export const ADMIN_ROLE = "ROLE_ADMIN";

export const adminGuard: CanActivateFn = () => {
	const router = inject(Router);
	const userService = inject(UserService);
	const auth = inject(Auth);

	const loginTree = router.createUrlTree(["/page4"]);
	const homeTree = router.createUrlTree(["/page1"]);

	return authState(auth).pipe(
		take(1),
		switchMap(fbUser => {
			if (!fbUser) {
				return of(loginTree);
			}
			const cached = userService.currentUser$.getValue();
			const user$ = cached ? of(cached) : userService.getUserById(fbUser.uid);
			return user$.pipe(
				map(user => user?.roles?.includes(ADMIN_ROLE) ? true : homeTree),
				catchError(() => of(homeTree))
			);
		})
	);
};
