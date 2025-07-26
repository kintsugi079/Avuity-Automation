import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, take } from 'rxjs';
import { ToastService } from '../..//services/toast/toast.service';
import { ApiService } from '../../services/api/api.service';
import { StorageService } from '../../services/storage/storage.service';
import { PeopleList } from './people.model';

@Injectable()
export class PeopleBll {

  selectedGroup = 'people';
  peopleNotFound = false;
  searchTerm = '';
  firstLoad = true;
  isDrawerOpen = false;
  searchBar: any;
  searchBarMobile: any;
  selectedPeopleFilter = 0;
  peopleListFilterCopy: any[] = [];
  peopleListUpdated: any[] = [];
  private peopleList: BehaviorSubject<PeopleList[]> = new BehaviorSubject<PeopleList[]>(null);
  private isLoading: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);

  constructor(
    private api: ApiService,
    private toast: ToastService,
    private storage: StorageService,
  ) { }

  getSearchBar(_searchBr, _searchBarMobile) {
    if (this.selectedGroup === 'people') {
      this.searchBarMobile = _searchBarMobile;
    } else {
      this.searchBar = _searchBr;
    }
  }

  public async searchPeople($event) {
    this.firstLoad = false;
    this.searchTerm = $event.detail.value;
    this.SearchPeopleFunc(this.searchTerm);
  }

  public async SearchPeopleFunc(searchTerm: string) {
    this.peopleListUpdated = [];
    this.isDrawerOpen = false;
    if (this.searchTerm === '') {
      this.getPeopleList();
      // this.peopleNotFound = false;
      return;
    }

    this.isLoading.next(true);

    const url = `user/search?search=${this.searchTerm}`;

    this.api.get(url).pipe(take(1)).subscribe((res: any) => {
      this.peopleList.next(res.items);
      if (res.items.length === 0) {
        this.peopleListFilterCopy = [];
        this.peopleNotFound = true;
        this.isLoading.next(false);
        this.selectedGroup === 'people' ? this.searchBarMobile?.setFocus() : this.searchBar.setFocus();
      }
      else {
        this.peopleNotFound = false;
        this.peopleListFilterCopy = res?.items;
        this.peopleListFilterCopy = this.peopleListFilterCopy.filter((people) => (people.firstName !== '' && people.firstName !== null && people.lastName !== '' && people.lastName !== null));
        if (this.selectedPeopleFilter === 1) {
          this.peopleListUpdated = this.peopleListFilterCopy.filter((people) => (people?.followStatus?.includes('follower')));
          if (this.peopleListUpdated.length === 0) {
            this.isLoading.next(false);
            this.peopleNotFound = true;
            this.selectedGroup === 'people' ? this.searchBarMobile?.setFocus() : this.searchBar.setFocus();
          }
        }
        else if (this.selectedPeopleFilter === 2) {
          this.peopleListUpdated = this.peopleListFilterCopy.filter((people) => (people?.followStatus?.includes('following')));
          if (this.peopleListUpdated.length === 0) {
            this.isLoading.next(false);
            this.peopleNotFound = true;
            this.selectedGroup === 'people' ? this.searchBarMobile?.setFocus() : this.searchBar.setFocus();
          }
        }
        else if (this.selectedPeopleFilter === 3) {
          this.peopleListUpdated = this.peopleListFilterCopy.filter((people) => (people?.followStatus?.includes('request_sent') || people?.followStatus?.includes('request_received')));
          if (this.peopleListUpdated.length === 0) {
            this.isLoading.next(false);
            this.peopleNotFound = true;
            this.selectedGroup === 'people' ? this.searchBarMobile?.setFocus() : this.searchBar.setFocus();
          }
        }
        else {
          this.peopleListUpdated = [...this.peopleListFilterCopy];
        }
        this.isLoading.next(false);
        this.selectedGroup === 'people' ? this.searchBarMobile?.setFocus() : this.searchBar.setFocus();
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

  public async followRequest(requestType, Id) {

    this.isLoading.next(true);
    this.isDrawerOpen = false;
    const formData = new FormData();
    formData.append('UserId', Id);
    const url = `user/follow-request?action=${requestType}`;

    this.api.post(url, formData).pipe(take(1)).subscribe((res: any) => {
      if (requestType === 'send') {
        this.peopleListFilterCopy = this.peopleListFilterCopy.map((person) => {
          if (person.UserId === Id) {
            if (person?.followStatus === null) {
              person.followStatus = [];
            }
            person.followStatus.push('request_sent');
            if (person.followStatus.includes('follow_back')) {
              person.followStatus = person.followStatus.filter((status) => (status !== 'follow_back'));
            }
          }
          return person;
        });
        this.peopleListUpdated = this.peopleListUpdated.map((person) => {
          if (person.UserId === Id) {
            if (person?.followStatus === null) {
              person.followStatus = [];
            }
            person.followStatus.push('request_sent');
            if (person.followStatus.includes('follow_back')) {
              person.followStatus = person.followStatus.filter((status) => (status !== 'follow_back'));
            }
          }
          return person;
        });
        this.toast.presentToast('Community.people.messages.request-sent', 2000, 'success');
      } else if (requestType === 'accept') {
        this.peopleListFilterCopy = this.peopleListFilterCopy.map((person) => {
          if (person.UserId === Id) {
            if (person?.followStatus === null) {
              person.followStatus = [];
            }
            person.followStatus = person.followStatus.filter((status) => (status !== 'request_received'));
            // person.followStatus.push('remove_follower');
            if (!person.followStatus.includes('following')) {
              person.followStatus.push('follow_back');
            }
            person.followStatus.push('follower');
          }
          return person;
        });
        this.peopleListUpdated = this.peopleListUpdated.map((person) => {
          if (person.UserId === Id) {
            if (person?.followStatus === null) {
              person.followStatus = [];
            }
            person.followStatus = person.followStatus.filter((status) => (status !== 'request_received'));
            // person.followStatus.push('remove_follower');
            if (!person.followStatus.includes('following')) {
              person.followStatus.push('follow_back');
            }
            person.followStatus.push('follower');
          }
          return person;
        });
        this.toast.presentToast('Community.people.messages.request-accepted', 2000, 'success');
      }
      else if (requestType === 'reject') {
        this.peopleListFilterCopy = this.peopleListFilterCopy.map((person) => {
          if (person.UserId === Id) {
            if (person?.followStatus === null) {
              person.followStatus = [];
            }
            person.followStatus = person.followStatus.filter((status) => (status !== 'request_received'));
          }
          return person;
        });
        this.peopleListUpdated = this.peopleListUpdated.map((person) => {
          if (person.UserId === Id) {
            if (person?.followStatus === null) {
              person.followStatus = [];
            }
            person.followStatus = person.followStatus.filter((status) => (status !== 'request_received'));
          }
          return person;
        });
        this.toast.presentToast('Community.people.messages.request-rejected', 2000, 'warn');
      }
      else if (requestType === 'remove') {
        this.peopleListFilterCopy = this.peopleListFilterCopy.map((person) => {
          if (person.UserId === Id) {
            if (person?.followStatus === null) {
              person.followStatus = [];
            }
            person.followStatus = person.followStatus.filter((status) => (status !== 'follower'));
          }
          return person;
        });
        this.peopleListUpdated = this.peopleListUpdated.map((person) => {
          if (person.UserId === Id) {
            if (person?.followStatus === null) {
              person.followStatus = [];
            }
            person.followStatus = person.followStatus.filter((status) => (status !== 'follower'));
          }
          return person;
        });
        this.toast.presentToast('Community.people.messages.user-removed', 2000, 'success');
      }
      else if (requestType === 'stop') {
        this.peopleListFilterCopy = this.peopleListFilterCopy.map((person) => {
          if (person.UserId === Id) {
            if (person?.followStatus === null) {
              person.followStatus = [];
            }

            person.followStatus = person.followStatus.filter((status) => (status !== 'following'));
          }
          return person;
        });
        this.peopleListUpdated = this.peopleListUpdated.map((person) => {
          if (person.UserId === Id) {
            if (person?.followStatus === null) {
              person.followStatus = [];
            }


            person.followStatus = person.followStatus.filter((status) => (status !== 'following'));
          }
          return person;
        });
        this.toast.presentToast('Community.people.messages.stopped-following', 2000, 'warn');
      }
      this.onTabChanged({ index: this.selectedPeopleFilter });
      this.isLoading.next(false);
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

  public async getPeopleList() {
    this.isLoading.next(true);
    const url = `user/people-list`;

    this.api.get(url).pipe(take(1)).subscribe((res: any) => {
      this.peopleList.next(res.items);
      this.peopleListUpdated = Object.values(res?.items);
      if (this.peopleListUpdated.length === 0) {
        this.peopleListFilterCopy = [...this.peopleListUpdated];
        this.isLoading.next(false);
        this.peopleNotFound = true;
        if (this.firstLoad === false) {
          this.selectedGroup === 'people' ? this.searchBarMobile?.setFocus() : this.searchBar.setFocus();
        }
      } else {
        this.peopleNotFound = false;
        this.peopleListUpdated = this.peopleListUpdated.filter((people) => (people.firstName !== '' && people.firstName !== null && people.lastName !== '' && people.lastName !== null));
        this.peopleListFilterCopy = [...this.peopleListUpdated];
        if (this.selectedPeopleFilter === 1) {
          this.peopleListUpdated = this.peopleListFilterCopy.filter((people) => (people?.followStatus?.includes('follower')));
          if (this.peopleListUpdated.length === 0) {
            this.isLoading.next(false);
            this.peopleNotFound = true;
            if (this.firstLoad === false) {
              this.selectedGroup === 'people' ? this.searchBarMobile?.setFocus() : this.searchBar.setFocus();
            }
          }
        }
        else if (this.selectedPeopleFilter === 2) {
          this.peopleListUpdated = this.peopleListFilterCopy.filter((people) => (people?.followStatus?.includes('following')));
          if (this.peopleListUpdated.length === 0) {
            this.isLoading.next(false);
            this.peopleNotFound = true;
            if (this.firstLoad === false) {
              this.selectedGroup === 'people' ? this.searchBarMobile?.setFocus() : this.searchBar.setFocus();
            }
          }
        }
        else if (this.selectedPeopleFilter === 3) {
          this.peopleListUpdated = this.peopleListFilterCopy.filter((people) => (people?.followStatus?.includes('request_sent') || people?.followStatus?.includes('request_received')));
          if (this.peopleListUpdated.length === 0) {
            this.isLoading.next(false);
            this.peopleNotFound = true;
            if (this.firstLoad === false) {
              this.selectedGroup === 'people' ? this.searchBarMobile?.setFocus() : this.searchBar.setFocus();
            }
          }
        }
        else {
          this.peopleListUpdated = [...this.peopleListFilterCopy];
        }
        this.isLoading.next(false);
        if (this.firstLoad === false) {
          this.selectedGroup === 'people' ? this.searchBarMobile?.setFocus() : this.searchBar.setFocus();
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
  }

  onTabChanged(e) {
    this.selectedPeopleFilter = e.index;
    this.storage.selectedTabIndex = e.index;
    switch (e.index) {
      case 0:
        this.filterFollowListAll();
        break;
      case 1:
        this.filterFollowListFollowers();
        break;
      case 2:
        this.filterFollowListFollowing();
        break;
      case 3:
        this.filterFollowListRequests();
        break;
    }
  }

  filterFollowListAll() {
    this.peopleNotFound = false;
    if (this.peopleListFilterCopy.length === 0) {
      this.peopleNotFound = true;
      return;
    }
    this.peopleListUpdated = [...this.peopleListFilterCopy];
  }

  filterFollowListFollowers() {
    this.peopleNotFound = false;
    this.peopleListUpdated = [];
    this.peopleListUpdated = this.peopleListFilterCopy.filter((people) => (people?.followStatus?.includes('follower')));
    if (this.peopleListUpdated.length === 0) {
      this.peopleNotFound = true;
    }
    // this.peopleListUpdated = [...this.peopleListFilterCopy];
  }

  filterFollowListFollowing() {
    this.peopleNotFound = false;
    this.peopleListUpdated = [];
    this.peopleListUpdated = this.peopleListFilterCopy.filter((people) => (people?.followStatus?.includes('following')));
    if (this.peopleListUpdated.length === 0) {
      this.peopleNotFound = true;
    }
  }

  filterFollowListRequests() {
    this.peopleNotFound = false;
    this.peopleListUpdated = [];
    this.peopleListUpdated = this.peopleListFilterCopy.filter((people) => (people?.followStatus?.includes('request_sent') || people?.followStatus?.includes('request_received')));
    if (this.peopleListUpdated.length === 0) {
      this.peopleNotFound = true;
    }
  }


  public get peopleList$(): Observable<PeopleList[]> {
    return this.peopleList.asObservable();
  }

  public get isLoading$(): Observable<boolean> {
    return this.isLoading.asObservable();
  }

}
