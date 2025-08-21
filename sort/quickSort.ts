function partition(arr:number[], start:number, end:number):number{
    let index = start -1, pivot = arr[end];
    for(let j =0; j<end; j++){
        // move all smaller elements to start before pivot
        // compare each element pivot , if it is less than move to start
        if(arr[j] <= pivot){
            index++;
            //swap
            [arr[j], arr[index]] = [arr[index], arr[j]];
        }
    }
    // move pivot element to  it's correct index
    index++;
    [arr[index], arr[end]] = [arr[end], arr[index]];



    return index;

}
function quickSort(arr:number[], start:number, end:number) {
    if(start <end){
        let pivotIndex = partition(arr,start,end);
        quickSort(arr,start,pivotIndex-1); // left side
        quickSort(arr,pivotIndex+1,arr.length-1);
    }
}

let arr1= [1, 2, 3, 4, 5, 8];
let arr2= [8,4,5,3,2,1];
let arr3= [1,3,5,9,6];

console.log(quickSort(arr1, 0,arr1.length-1));
console.log(quickSort(arr2, 0,arr2.length-1));
console.log(quickSort(arr3, 0,arr3.length-1));