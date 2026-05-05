const mongoose = require('mongoose');
const Problem = require('./src/models/Problem');
require('dotenv').config();

const problems = [
    {
        title: "Two Sum",
        slug: "two-sum",
        description: `Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.

You may assume that each input would have exactly one solution, and you may not use the same element twice.

You can return the answer in any order.`,
        difficulty: "Easy",
        starterCode: `#include <iostream>
#include <vector>
#include <unordered_map>
using namespace std;

class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        // Write your solution here
        
    }
};

int main() {
    int n;
    cin >> n;
    vector<int> nums(n);
    for(int i = 0; i < n; i++) {
        cin >> nums[i];
    }
    int target;
    cin >> target;
    
    Solution sol;
    vector<int> result = sol.twoSum(nums, target);
    cout << result[0] << " " << result[1] << endl;
    
    return 0;
}`,
        examples: [
            {
                input: "nums = [2,7,11,15], target = 9",
                output: "[0,1]",
                explanation: "Because nums[0] + nums[1] == 2 + 7 == 9, we return [0, 1]."
            },
            {
                input: "nums = [3,2,4], target = 6",
                output: "[1,2]",
                explanation: "Because nums[1] + nums[2] == 2 + 4 == 6, we return [1, 2]."
            },
            {
                input: "nums = [3,3], target = 6",
                output: "[0,1]",
                explanation: "Because nums[0] + nums[1] == 3 + 3 == 6, we return [0, 1]."
            }
        ],
        constraints: [
            "2 <= nums.length <= 10^4",
            "-10^9 <= nums[i] <= 10^9",
            "-10^9 <= target <= 10^9",
            "Only one valid answer exists."
        ],
        testCases: [
            {
                input: "4\n2 7 11 15\n9",
                output: "0 1"
            },
            {
                input: "3\n3 2 4\n6",
                output: "1 2"
            },
            {
                input: "2\n3 3\n6",
                output: "0 1"
            },
            {
                input: "5\n1 2 3 4 5\n9",
                output: "3 4"
            },
            {
                input: "5\n-1 -2 -3 -4 -5\n-8",
                output: "2 4"
            },
            {
                input: "4\n0 4 3 0\n0",
                output: "0 3"
            },
            {
                input: "4\n-3 4 3 90\n0",
                output: "0 2"
            },
            {
                input: "17\n1 1 1 1 1 4 1 1 1 1 1 7 1 1 1 1 1\n11",
                output: "5 11"
            }
        ]
    },
    {
        title: "Valid Parentheses",
        slug: "valid-parentheses",
        description: `Given a string s containing just the characters '(', ')', '{', '}', '[' and ']', determine if the input string is valid.

An input string is valid if:
1. Open brackets must be closed by the same type of brackets.
2. Open brackets must be closed in the correct order.
3. Every close bracket has a corresponding open bracket of the same type.`,
        difficulty: "Easy",
        starterCode: `function isValid(s) {
    // Write your solution here
    
}`,
        examples: [
            {
                input: 's = "()"',
                output: "true",
                explanation: "The string contains valid parentheses."
            },
            {
                input: 's = "()[]{}"',
                output: "true",
                explanation: "All brackets are properly matched and closed."
            },
            {
                input: 's = "(]"',
                output: "false",
                explanation: "The brackets are not properly matched."
            }
        ],
        constraints: [
            "1 <= s.length <= 10^4",
            "s consists of parentheses only '()[]{}'."
        ],
        testCases: [
            {
                input: "()",
                output: "true"
            },
            {
                input: "()[]{}",
                output: "true"
            },
            {
                input: "(]",
                output: "false"
            },
            {
                input: "([)]",
                output: "false"
            },
            {
                input: "{[]}",
                output: "true"
            }
        ]
    },
    {
        title: "Reverse Integer",
        slug: "reverse-integer",
        description: `Given a signed 32-bit integer x, return x with its digits reversed. If reversing x causes the value to go outside the signed 32-bit integer range [-2^31, 2^31 - 1], then return 0.

Assume the environment does not allow you to store 64-bit integers (signed or unsigned).`,
        difficulty: "Medium",
        starterCode: `function reverse(x) {
    // Write your solution here
    
}`,
        examples: [
            {
                input: "x = 123",
                output: "321",
                explanation: "The digits of 123 reversed give 321."
            },
            {
                input: "x = -123",
                output: "-321",
                explanation: "The digits of -123 reversed give -321."
            },
            {
                input: "x = 120",
                output: "21",
                explanation: "The digits of 120 reversed give 021, which is 21."
            }
        ],
        constraints: [
            "-2^31 <= x <= 2^31 - 1"
        ],
        testCases: [
            {
                input: "123",
                output: "321"
            },
            {
                input: "-123",
                output: "-321"
            },
            {
                input: "120",
                output: "21"
            },
            {
                input: "0",
                output: "0"
            },
            {
                input: "1534236469",
                output: "0"
            }
        ]
    }
];

async function seedProblems() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        // Clear existing problems
        await Problem.deleteMany({});
        console.log('Cleared existing problems');

        // Insert new problems
        await Problem.insertMany(problems);
        console.log('Problems seeded successfully');

        process.exit(0);
    } catch (error) {
        console.error('Error seeding problems:', error);
        process.exit(1);
    }
}

seedProblems();