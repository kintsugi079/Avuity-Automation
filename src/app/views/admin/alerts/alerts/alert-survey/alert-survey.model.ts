export class Step {

    key: string;

    question: any;

    value?: any;

    constructor(key: string, question: string) {
        this.key = key;
        this.question = question;
    }
}

export interface State {
    isInitial?: boolean;
    isNewSurvey?: boolean;
    isSuccess?: boolean;
    isAlreadyDone?: boolean;
    isError?: boolean;
    message?: string;
}
