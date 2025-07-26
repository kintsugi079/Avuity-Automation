import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, take } from 'rxjs';
import { ApiService } from '../../../services/api/api.service';
import { ToastService } from '../../../services/toast/toast.service';

@Injectable()
export class EditGroupBll {

  private isLoading: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
  private isSearching: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
  private people_List: BehaviorSubject<any> = new BehaviorSubject<any>(null);
  searchTerm;
  peopleList;
  followerList = [];
  membersList;


  constructor(
    private api: ApiService,
    private toast: ToastService
  ) { }

  public async updateGroup(gName, gId) {
    this.isLoading.next(true);
    const formData = new FormData();
    formData.append('GroupName', gName);
    let url: string = `group/update-group`;
    if (gId) {
      url += `?GroupId=${gId}`;
    }
    this.api.post(url, formData).pipe(take(1)).subscribe((res) => {
      if (res.statusCode == 200) {
        this.isLoading.next(false);
        this.toast.presentToast('Community.groups.popup.messages.update-success', 2000, 'success')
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

  public async deleteGroup(gId,modal) {
    this.isLoading.next(true);
    const formData = new FormData();
    let url: string = `group/delete-group`;
    if (gId) {
      url += `?GroupId=${gId}`;
    }
    this.api.post(url, formData).pipe(take(1)).subscribe((res) => {
      if (res.statusCode == 200) {
        this.isLoading.next(false);

        this.toast.presentToast('Community.groups.popup.messages.delete-success', 2000, 'success')
        modal.dismiss()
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

  async getPeopleList(members) {

    this.isLoading.next(true);
    this.membersList = members
    this.membersList = this.membersList.map((person) => {
      return { ...person, member: true }
    })
    let url: string = `user/people-list`;
    this.api.get(url).pipe(take(1)).subscribe((data: any) => {
      this.peopleList = [];
      for (let [i, p] of Object.entries(data?.items)) {
        this.peopleList.push(p)
      }
      this.peopleList = this.peopleList.map((person) => {
        if (this.membersList.length > 0) {
          for (let m of this.membersList) {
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
      this.followerList = []
      if (this.peopleList.length === 0) {
        this.followerList = [];
      }
      else {
        for (let [i, person] of this.peopleList.entries()) {
          if (person.followStatus.length > 0) {
            let c = false
            for (let status of person.followStatus) {
              if (status === 'following') {
                c = true
              }
            }
            if (c == true) {
              this.followerList.push(person)
            }
          }
        }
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
    this.people_List.next(this.membersList)
    this.isLoading.next(false);
  }

  async searchUsers(name) {
    this.isSearching.next(true)
    this.searchTerm = name.toLowerCase();
    let searchList = [];
    // if the search term is empty, return default users list
    if (this.searchTerm === '') {
      searchList = this.membersList
      this.people_List.next(searchList)
      this.isSearching.next(false)

    } else {
      for (let [i, p] of this.followerList.entries()) {
        let firstname = p.firstName.toLowerCase()
        let lastname = p.lastName.toLowerCase()
        if (firstname.includes(this.searchTerm) || lastname.includes(this.searchTerm)) {
          this.membersList.forEach((m) => {
            if (p.UserId == m.UserId) {
              p.member = true
            }
          });
          searchList.push(p)
        }
      }

      this.people_List.next(searchList)
      this.isSearching.next(false)
    }
  }

  public async addMember(addmember, groupId) {
    this.isLoading.next(true);

    const formData = new FormData();
    formData.append('UserId', addmember.UserId);
    let url: string = `group/add-member`;
    if (groupId) {
      url += `?GroupId=${groupId}`;
      this.api.post(url, formData).pipe(take(1)).subscribe((res) => {
        if (res.statusCode == 200) {
          for (let [i, v] of this.followerList.entries()) {
            if (v.UserId == addmember.UserId) {
              v.member = true
              this.membersList.push(v)
            }
          }
          this.isLoading.next(false);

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
    }

  }

  public async removeMember(member, groupId) {
    this.isLoading.next(true);

    const formData = new FormData();
    formData.append('UserId', member.UserId);
    let url: string = `group/remove-member`;
    if (groupId) {
      url += `?GroupId=${groupId}`;
      this.api.post(url, formData).pipe(take(1)).subscribe((res) => {
        if (res.statusCode == 200) {
          for (let [i, v] of this.membersList.entries()) {

            if (v.UserId == member.UserId) {
              for (let [index, m] of this.followerList.entries()) {
                if (v.UserId == m.UserId) {
                  m.member = false
                }
              }
              v.member = false
              this.membersList.splice(i, 1)
            }
          }
          this.isLoading.next(false);

          //this.people_List.next(this.membersList)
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
    }
  }


  public get isLoading$(): Observable<boolean> {
    return this.isLoading.asObservable();
  }

  public get isSearching$(): Observable<boolean> {
    return this.isSearching.asObservable();
  }

  public get peopleList$(): Observable<boolean> {
    return this.people_List.asObservable();
  }
}
