import type * as t from "@thestarweb/star-framework-app-web";
declare module "@thestarweb/star-framework-app-web"{
	interface AllApi{
	"@thestarweb/star-web-user-center-server":{
		GET:{
			"/":{
				prop:{
				},
				return:any
			},
			"/login":{
				prop:{
				},
				return:any
			},
			"/register":{
				prop:{},
				return:any
			},
			"/token-message":{
				prop:{
					header?:{"referer": string,},
				},
				return:any
			},
			"/home/":{
				prop:{
				},
				return:any
			},
			"/home/safe":{
				prop:{},
				return:any
			},
			"/user/:uid":{
				prop:{
				},
				return:any
			},
			"/user/head/:uid":{
				prop:{
				},
				return:any
			},
		}
		POST:{
			"/login":{
				prop:{
					body:{"mode": 1|2,"username": (string)|(number),"password": string,"remember"?: boolean,},
					header?:{"user-agent": string,},
				},
				return:any
			},
			"/register":{
				prop:{
					body:{"username": string,"password": string,},
				},
				return:any
			},
			"/renewToken":{
				prop:{},
				return:any
			},
			"/refreshToken":{
				prop:{
					body:string,
					header?:{"user-agent": string,},
				},
				return:any
			},
			"/check":{
				prop:{
					body:{"withPermission"?: string[],"system": string,},
				},
				return:{"user": {"username": string,"uid": number,},"hasPermission": boolean,}
			},
			"/home/logins":{
				prop:{
				},
				return:any
			},
			"/home/logout":{
				prop:{
				},
				return:any
			},
			"/home/logoutOtherOfSelf":{
				prop:{
					body:{"token": string,},
				},
				return:any
			},
			"/home/change-password":{
				prop:{
					body:{"oldPassword": string,"newPassword": string,},
				},
				return:any
			},
		}
	}
	}
}