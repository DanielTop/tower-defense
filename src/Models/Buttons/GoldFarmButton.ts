import Button from '@/Models/Buttons/Button'
import { HEIGHT } from '@/config'
import GoldFarm from '@/Models/Buildings/GoldFarm'
import GameScene from '@/Scenes/GameScene'

const imageKey = 'goldFarmButton' as const

export default class GoldFarmButton extends Button {
    public constructor(scene: GameScene) {
        const x = 360 // третья кнопка справа от magic tower
        const y = HEIGHT - 100

        super(scene, GoldFarm.price, x, y, imageKey)
    }

    public static spawn(scene: GameScene): GoldFarmButton {
        const button = new GoldFarmButton(scene)
        button.create()

        return button
    }
}
