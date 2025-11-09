export class Groups {
    data: Group
    message: string
    statusCode: number
}

export class Group {
    GroupId: number
    GroupName: string
    members: []
}

export class User {
    UserId: number
    email: string
    firstName: string
    lastName: string
    picture: string
    username: string
}