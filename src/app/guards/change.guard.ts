import { inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { CanDeactivateFn } from '@angular/router';
import { take } from 'rxjs';
import { IPage } from '../commons/page';
import { ChangeConfirmationComponent, DialogData, Result } from '../views/shared/dialogs/change-confirmation/change-confirmation.component';

export const ChangeGuard: CanDeactivateFn<IPage> = (page: IPage): Promise<boolean> => {
    return new Promise<boolean>((resolve, _reject) => {
        const dialog = inject(MatDialog);
        if (page.canDeactivate || dialog.openDialogs?.length) {
            resolve(true);
        } else {
            const data: DialogData = {
                title: 'Unsaved Changes',
                question: 'Are you sure you want to move from this window?',
                warning: 'All your changes will be discarded.',
                discardButtonText: 'Yes, discard',
                keepEditingButtonText: 'No, keep editing',
                saveChangesButtonText: page.canSave ? 'Save changes' : undefined
            };
            const dialogRef = dialog.open(ChangeConfirmationComponent, { width: '520px', data });
            dialogRef.afterClosed().pipe(take(1)).subscribe((result: Result) => {
                switch (result) {
                    case Result.Save:
                        page.saveChanges();
                        resolve(true);
                        break;
                    case Result.Discard:
                        page.discardChanges();
                        resolve(true);
                        break;
                    default:
                        resolve(false);
                        break;
                }
            });
        }
    });
}
