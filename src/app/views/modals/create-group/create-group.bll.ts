import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, take } from 'rxjs';
import { ApiService } from '../../../services/api/api.service';
import { ToastService } from '../../../services/toast/toast.service';

@Injectable()
export class CreateGroupBll {

  private isLoading: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
  private isCreated: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
  private isSearching: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
  private people_List: BehaviorSubject<any> = new BehaviorSubject<any>(null);
  private peopleNotFound: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
  peopleList;
  searchTerm;
  list;
  groupId;



  constructor(
    private api: ApiService,
    private toast: ToastService
  ) { }

  public async createGroup(gName: string) {
    this.isLoading.next(true)
    const formData = new FormData();
    formData.append('GroupName', gName);
    let url: string = `group/create-group`;
    this.api.post(url, formData).pipe(take(1)).subscribe((res) => {
      if (res.statusCode == 200) {
        this.groupId = res.data.GroupId;
        this.isLoading.next(false)
        this.isCreated.next(true)
      }
    }, (error) => {
      switch (error.error?.statusCode) {
        case 400:
          this.toast.presentToast(error.error?.message, 2000);
          this.isLoading.next(false);
          break;
        default:
          this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
          this.isLoading.next(false);
          break;
      }
    });
  }

  async getPeopleList(members?) {
    this.isSearching.next(true);
    let url: string = `user/people-list`;
    this.api.get(url).pipe(take(1)).subscribe((data: any) => {
      this.peopleList = [];
      for (let [i, p] of Object.entries(data?.items)) {
        this.peopleList.push(p)
      }
      this.peopleList = this.peopleList.map((person) => {
        if (members.length > 0) {
          for (let m of members) {
            if (m) {
              if (m.UserId == person.UserId) {
                return { ...person, member: true }
              } else {
                return { ...person, member: false }
              }
            }
          }
        } else {
          return { ...person, member: false }
        }

      })

      let followerList = [];
      if (this.peopleList.length === 0) {
        followerList = [];
        this.peopleNotFound.next(true)
      }
      else {
        this.peopleNotFound.next(false)
        for (let [i, person] of this.peopleList.entries()) {
          if (person.followStatus.length > 0) {
            let c = false
            for (let status of person.followStatus) {
              if (status === 'following') {
                c = true
              }
            }
            if (c == true) {
              this.peopleNotFound.next(false)
              followerList.push(person)
            }
          }
        }
      }

      this.list = followerList
      this.people_List.next(this.list)
      this.isSearching.next(false);
    }, (error) => {
      switch (error.error?.statusCode) {
        case 400:
          this.toast.presentToast(error.error?.message, 2000);
          this.isLoading.next(false);
          this.isSearching.next(false);
          break;
        default:
          this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
          this.isLoading.next(false);
          this.isSearching.next(false);
          break;
      }
    });
  }

  async searchUsers(name) {
    this.isSearching.next(true)
    this.searchTerm = name.toLowerCase();
    let searchList = [];
    // if the search term is empty, return default users list
    if (this.searchTerm === '') {
      this.people_List.next(this.list)
      this.isSearching.next(false)
      return;
    }
    else {
      for (let [i, p] of this.list.entries()) {
        let firstname = p.firstName.toLowerCase()
        let lastname = p.lastName.toLowerCase()
        if (firstname.includes(this.searchTerm) || lastname.includes(this.searchTerm)) {
          searchList.push(p)
        }
      }
      this.people_List.next(searchList)
    }


    this.isSearching.next(false)

  }

  public async addMember(member) {
    const formData = new FormData();
    formData.append('UserId', member.UserId);
    let url: string = `group/add-member`;
    if (this.groupId) {
      url += `?GroupId=${this.groupId}`;
      this.api.post(url, formData).pipe(take(1)).subscribe((res) => {
        if (res.statusCode == 200) {
          for (let [i, v] of this.list.entries()) {
            if (v.UserId == member.UserId) {
              v.member = true
            }
          }
          this.peopleList(this.list)
          this.getPeopleList(this.list)

          this.toast.presentToast('Community.groups.popup.messages.user-added', 2000, 'success')
        }
      }, (error) => {
        switch (error.error?.statusCode) {
          case 400:
            this.toast.presentToast(error.error?.message, 2000);
            this.isLoading.next(false);
            break;
          default:
            this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
            this.isLoading.next(false);
            break;
        }
      });
    } else {
      this.toast.presentToast('Community.groups.popup.messages.create-fail', 2000)
    }

  }

  public async removeMember(member) {
    const formData = new FormData();
    formData.append('UserId', member.UserId);
    let url: string = `group/remove-member`;
    if (this.groupId) {
      url += `?GroupId=${this.groupId}`;
      this.api.post(url, formData).pipe(take(1)).subscribe((res) => {
        if (res.statusCode == 200) {
          for (let [i, v] of this.list.entries()) {
            if (v.UserId == member.UserId) {
              v.member = false
            }
          }
          this.peopleList(this.list)
          this.getPeopleList(this.list)
          this.toast.presentToast('Community.groups.popup.messages.user-removed', 2000, 'success')
        }
      }, (error) => {
        switch (error.error?.statusCode) {
          case 400:
            this.toast.presentToast(error.error?.message, 2000);
            this.isLoading.next(false);
            break;
          default:
            this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
            this.isLoading.next(false);
            break;
        }
      });
    } else {
      this.toast.presentToast('Community.groups.popup.messages.create-fail', 2000)
    }

  }

  public get isLoading$(): Observable<boolean> {
    return this.isLoading.asObservable();
  }

  public get isSearching$(): Observable<boolean> {
    return this.isSearching.asObservable();
  }


  public get isCreated$(): Observable<boolean> {
    return this.isCreated.asObservable();
  }

  public get peopleNotFound$(): Observable<boolean> {
    return this.isLoading.asObservable();
  }

  public get peopleList$(): Observable<boolean> {
    return this.people_List.asObservable();
  }
}
