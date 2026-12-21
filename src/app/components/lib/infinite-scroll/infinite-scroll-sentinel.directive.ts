import {Directive, ElementRef, EventEmitter, inject, NgZone, OnDestroy, OnInit, Output} from "@angular/core";

@Directive({
	selector: "[appInfiniteScrollSentinel]"
})
export class InfiniteScrollSentinelDirective implements OnInit, OnDestroy {
	@Output() reached = new EventEmitter<void>();

	private _el = inject(ElementRef<HTMLElement>);
	private _zone = inject(NgZone);
	private _observer: IntersectionObserver | undefined;

	ngOnInit(): void {
		if (typeof IntersectionObserver === "undefined") {
			return;
		}
		this._observer = new IntersectionObserver(entries => {
			if (entries.some(entry => entry.isIntersecting)) {
				this._zone.run(() => this.reached.emit());
			}
		}, {rootMargin: "200px"});
		this._observer.observe(this._el.nativeElement);
	}

	ngOnDestroy(): void {
		this._observer?.disconnect();
	}
}
