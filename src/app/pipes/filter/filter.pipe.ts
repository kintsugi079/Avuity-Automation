import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'filter'
})
export class FilterPipe implements PipeTransform {

  transform(value: any, searchText: string): any {
    if (!value) {
      return [];
    }
    if (!searchText) {
      return value.filter(item => {
        item.groups = item.backGroups ?  item.backGroups : item.groups;
        return true;
      });  
    }
    searchText = searchText.toLowerCase();
    

    return value.filter(item => {
      let match = false;
 
      Object.keys(item).forEach(key => {
        if (key!='AreaId' && key!='FloorId' && item[key] && item[key].toString().toLowerCase().includes(searchText)) {
          match = true;
        }
      });
      
      item.groups = item.backGroups ?  item.backGroups : item.groups;
      item.backGroups = item.groups ? [...item.groups] : undefined;
      item.groups = item.groups?.filter(item=>{
        let cMatch = false;
        Object.keys(item).forEach(key => {
          if (item[key] && item[key].toString().toLowerCase().includes(searchText)) {
            match = true;
            cMatch = true;
          }
        });
        return cMatch;
      });
      
      return match;
    });  
  }

}


@Pipe({ name: "find" })
export class FindPipe implements PipeTransform {
  transform(arr: any, searchProp: string, searchValue: string, showProp: string) {
    if (arr && searchProp && searchValue && showProp) {
      let itm =  arr.find(item => item[searchProp] == searchValue);
      return itm ? itm[showProp] : '';
    }else{
      return '';
    }
  }
}


@Pipe({ name: "getLabels" })
export class GetLabelsPipe implements PipeTransform {
  transform(arr: any, searchProp: string, searchValue: any, showProp: string) {
    if (arr && searchProp && searchValue && showProp) {
      let itms =  arr.filter(item => searchValue.includes(item[searchProp]));
      return itms.map((obj) => { return obj[showProp] }).join(', ');
    }else{
      return '';
    }
  }
}