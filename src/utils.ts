//people shurve all their extra  function in utils.ts file
export function random(len: number) {
    let options = "qwertyuiasdfghjklzxcvbnm12345678";
    let length = options.length;

    let ans = "";

    for (let i = 0; i < len; i++) {
        ans += options[Math.floor((Math.random() * length))] // 0 => 20
    }

    return ans;
}