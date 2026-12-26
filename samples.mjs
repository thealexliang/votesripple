// SPDX-License-Identifier: MIT
const ballots = (n, ranking) => Array.from({length:n}, () => [...ranking]);
export const dinnerSample = [...ballots(6,[0,1,2]), ...ballots(6,[1,0,2]), ...ballots(2,[2,0,1]), ...ballots(2,[2,1,0])];
export const standardSample = [...ballots(7,[0,1,2]), ...ballots(6,[1,0,2]), ...ballots(4,[2,1,0])];
export const sampleForPoll = poll => poll===0 ? dinnerSample : standardSample;
