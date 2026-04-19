const useFixedPrice = (price: string | number) => {
  const calcPrice = 800000 * 1.44
  const fixedPrice = Number(price) === 800000 || price.toString() === '800000.00' ? calcPrice : price.toString()
  return fixedPrice
}
export default useFixedPrice
