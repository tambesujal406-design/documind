/** "Page 4" for one page, "Pages 9 to 20" for several. */
export function pageRange(firstPage: number, lastPage: number): string {
  return firstPage === lastPage ? `Page ${firstPage}` : `Pages ${firstPage} to ${lastPage}`
}
