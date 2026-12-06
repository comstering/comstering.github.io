// 시리즈의 첫 글 → 마지막 글 날짜. 같은 날이면 한 번만 쓴다.
export const DateRange = ({ first, last }: { first: string; last: string }) =>
  first === last ? (
    <time dateTime={first}>{first}</time>
  ) : (
    <>
      <time dateTime={first}>{first}</time> →{" "}
      <time dateTime={last}>{last}</time>
    </>
  );
