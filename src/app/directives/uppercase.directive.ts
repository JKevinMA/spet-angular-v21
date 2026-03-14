import { Directive, ElementRef, HostListener } from '@angular/core';

@Directive({
    selector: '[appUpperCase]',
    standalone: true
})
export class UpperCaseDirective {

    constructor(private el: ElementRef) { }

    @HostListener('input', ['$event']) onInputChange(event: Event) {
        const input = event.target as HTMLInputElement;
        if (!input) return;

        const value = input.value;
        if (!value) return;

        const upperValue = value.toUpperCase();

        if (value !== upperValue) {
            const start = input.selectionStart;
            const end = input.selectionEnd;

            input.value = upperValue;
            try {
                if (start !== null && end !== null) {
                    input.setSelectionRange(start, end);
                }
            } catch (e) {
                // Some input types don't support selection range
            }

            input.dispatchEvent(new Event('input', { bubbles: false, cancelable: true }));
        }
    }
}