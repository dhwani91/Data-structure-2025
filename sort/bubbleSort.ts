function bubbleSortOptimized(arr) {
    let n = arr.length;
    let swapped;
    for (let i = 0; i < n - 1; i++) {
        swapped = false;
        for (let j = 0; j < n - i - 1; j++) {
            if (arr[j] > arr[j + 1]) {
                [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
                swapped = true;
            }
        }
        if (!swapped) break; // Early exit if already sorted
    }
    return arr;
}

console.log(bubbleSortOptimized([2, 3, 4, 5, 8])); // [2, 3, 4, 5, 8]
