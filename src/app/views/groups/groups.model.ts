export class Groups{
    data: group
    message: string
    statusCode: number
}

export class group{
    GroupId: number
    GroupName: string
    members:[]
}

export class user{
    UserId: number
    email: string
    firstName: string
    lastName: string
    picture: string
    username: string
}