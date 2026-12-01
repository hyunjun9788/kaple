import { Header } from '../components/Header'
import { Empty } from '../components/StateView'

/** 아직 구현하지 않은 화면. 단계별로 실제 화면으로 바꾼다. */
export function Placeholder({ title, back = true }: { title?: string; back?: boolean }) {
  return (
    <>
      <Header title={title} back={back} />
      <Empty message="준비 중인 화면입니다." />
    </>
  )
}
