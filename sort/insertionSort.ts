function insertionSort(nums: number[]): void {
    for (let outer=0; outer<nums.length; outer++){
        for(let inner= outer; inner >=0 ; inner--){
            if(nums[inner] < nums[inner-1]){
                //swap
                [nums[inner], nums[inner-1]] =[nums[inner-1], nums[inner]]
            }
        }
    }
}

console.log(insertionSort([2, 3, 4, 5, 8])); // [2, 3, 4, 5, 8]

