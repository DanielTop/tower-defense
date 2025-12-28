import Button from '@/Models/Buttons/Button'
import { HEIGHT } from '@/config'
import IceTower from '@/Models/Tower/IceTower'
import GameScene from '@/Scenes/GameScene'

const imageKey = 'iceTowerButton' as const

export default class IceTowerButton extends Button {
    public constructor(scene: GameScene) {
        const x = 640
        const y = HEIGHT - 100

        super(scene, IceTower.price, x, y, imageKey)
    }

    public static spawn(scene: GameScene): IceTowerButton {
        const button = new IceTowerButton(scene)
        button.create()

        return button
    }
}
